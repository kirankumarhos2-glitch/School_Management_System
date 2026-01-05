<?php

namespace App\Http\Controllers;

use App\Models\employee;
use App\Models\EmployeeAttendanceAbsence;
use App\Models\EmployeeAttendanceSubmission;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class EmployeeAttendanceController extends Controller
{
    /**
     * List employees for a role & date.
     * ?role_id=2&date=2025-09-02
     */
    public function employees_list(Request $request)
    {
        $data = $request->validate([
            'role_id' => 'required|integer',
            'date'    => 'required|string',
        ]);

        [$dd,$mm,$yy,$key,$col] = $this->parseAndKey($data['date']);

        $employees = Employee::where('employee_role', $data['role_id'])
            ->select('employee_id','name')
            ->orderBy('name')
            ->get();

        $ids = $employees->pluck('employee_id')->all();
        $absMap = EmployeeAttendanceAbsence::whereIn('employee_id', $ids)->get()->keyBy('employee_id');

        $rows = [];
        foreach ($employees as $emp) {
            $status = 1; // present by default
            $abs = $absMap->get($emp->employee_id);
            if ($abs && is_array($abs->{$col})) {
                $map = $this->toAssoc($abs->{$col});
                if (array_key_exists($key, $map) && (int)$map[$key] === 0) {
                    $status = 0;
                }
            }
            $rows[] = [
                'employee_id' => $emp->employee_id,
                'name'        => $emp->name,
                'date'        => $key,
                'status'      => $status
            ];
        }

        return response()->json([
            'role_id' => $data['role_id'],
            'date'    => $key,
            'data'    => $rows
        ]);
    }

    /**
     * Submit attendance for employees by role & date.
     */
    public function submit_attendance(Request $request)
    {
        $data = $request->validate([
            'role_id'            => 'required|integer',
            'role_name'          => 'required|string',
            'date'               => 'required|string',
            'submitted_by'       => 'required|string',
            'absent_employee_ids' => 'array',
            'absent_employee_ids.*' => 'string'
        ]);

        [$dd,$mm,$yy,$key,$col] = $this->parseAndKey($data['date']);

        $submission = EmployeeAttendanceSubmission::updateOrCreate(
            ['role_id'=>$data['role_id'],'submitted_date'=>Carbon::createFromFormat('d-m-Y',$key)->format('Y-m-d')],
            ['role_name'=>$data['role_name'],'submitted_by'=>$data['submitted_by']]
        );

        $absentIds = collect($data['absent_employee_ids'] ?? [])->unique()->values();
        $employees = Employee::where('employee_role',$data['role_id'])->get()->keyBy('employee_id');

        DB::beginTransaction();
        try {
            // remove old marks for present employees
            $prevAbsent = EmployeeAttendanceAbsence::whereIn('employee_id', $employees->keys())->get();
            foreach ($prevAbsent as $rec) {
                $month = $rec->{$col} ?? [];
                $map = $this->toAssoc($month);
                if (array_key_exists($key,$map) && !$absentIds->contains($rec->employee_id)) {
                    unset($map[$key]);
                    $rec->{$col} = $this->toList($map);
                    $rec->save();
                }
            }

            // add marks for absentees
            foreach ($absentIds as $eid) {
                if (!$employees->has($eid)) continue;
                $emp = $employees->get($eid);

                $abs = EmployeeAttendanceAbsence::firstOrNew(['employee_id'=>$eid]);
                if (!$abs->exists) {
                    $abs->employee_name = $emp->name;
                    $abs->role_id = $data['role_id'];
                }
                $map = $this->toAssoc($abs->{$col} ?? []);
                $map[$key] = 0;
                $abs->{$col} = $this->toList($map);
                $abs->save();
            }

            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json(['message'=>'Failed','error'=>$e->getMessage()],500);
        }

        return response()->json(['message'=>'Attendance submitted','submission'=>$submission,'absent_ids'=>$absentIds],201);
    }

    /**
     * Daywise report for employees by role & date.
     */
    public function daywise_report(Request $request)
    {
        $data = $request->validate([
            'role_id'=>'required|integer',
            'date'=>'required|string',
        ]);

        [$dd,$mm,$yy,$key,$col] = $this->parseAndKey($data['date']);

        $employees = Employee::where('employee_role',$data['role_id'])->select('employee_id','name')->get();
        $ids = $employees->pluck('employee_id')->all();
        $absMap = EmployeeAttendanceAbsence::whereIn('employee_id',$ids)->get()->keyBy('employee_id');

        $rows = [];
        foreach ($employees as $emp) {
            $status = 1;
            $abs = $absMap->get($emp->employee_id);
            if ($abs && is_array($abs->{$col})) {
                $map = $this->toAssoc($abs->{$col});
                if (array_key_exists($key,$map)) $status = 0;
            }
            $rows[] = ['employee_id'=>$emp->employee_id,'name'=>$emp->name,'status'=>$status];
        }

        $submission = EmployeeAttendanceSubmission::where('role_id',$data['role_id'])
            ->whereDate('submitted_date', Carbon::createFromFormat('d-m-Y',$key)->format('Y-m-d'))
            ->first();

        return response()->json([
            'role_id'=>$data['role_id'],
            'date'=>$key,
            'submitted'=>(bool)$submission,
            'submitted_by'=>$submission->submitted_by ?? null,
            'data'=>$rows
        ]);
    }

    /**
     * Update attendance submission.
     */
    public function update_attendance(Request $request,int $id)
    {
        $submission = EmployeeAttendanceSubmission::findOrFail($id);
        $data = $request->validate([
            'submitted_by'=>'required|string',
            'absent_employee_ids'=>'array',
            'absent_employee_ids.*'=>'string'
        ]);

        [$dd,$mm,$yy,$key,$col] = $this->parseAndKey($submission->submitted_date->format('Y-m-d'));

        $employees = Employee::where('employee_role',$submission->role_id)->get()->keyBy('employee_id');
        $newAbsent = collect($data['absent_employee_ids'] ?? [])->unique()->values();

        DB::beginTransaction();
        try {
            $current = EmployeeAttendanceAbsence::whereIn('employee_id',$employees->keys())->get();
            $currentAbsentIds = [];
            foreach ($current as $rec) {
                $map = $this->toAssoc($rec->{$col} ?? []);
                if (array_key_exists($key,$map)) $currentAbsentIds[] = $rec->employee_id;
            }
            $currentAbsent = collect($currentAbsentIds);
            $toRemove = $currentAbsent->diff($newAbsent);
            $toAdd = $newAbsent->diff($currentAbsent);

            foreach ($current as $rec) {
                if (!$toRemove->contains($rec->employee_id)) continue;
                $map = $this->toAssoc($rec->{$col} ?? []);
                unset($map[$key]);
                $rec->{$col} = $this->toList($map);
                $rec->save();
            }

            foreach ($toAdd as $eid) {
                if (!$employees->has($eid)) continue;
                $emp = $employees->get($eid);
                $abs = EmployeeAttendanceAbsence::firstOrNew(['employee_id'=>$eid]);
                if (!$abs->exists) {
                    $abs->employee_name = $emp->name;
                    $abs->role_id = $submission->role_id;
                }
                $map = $this->toAssoc($abs->{$col} ?? []);
                $map[$key]=0;
                $abs->{$col}=$this->toList($map);
                $abs->save();
            }

            $submission->submitted_by = $data['submitted_by'];
            $submission->save();

            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json(['message'=>'Failed to update','error'=>$e->getMessage()],500);
        }

        return response()->json(['message'=>'Submission updated']);
    }

    /**
     * Delete submission.
     */
    public function delete_attendance(int $id)
    {
        $submission = EmployeeAttendanceSubmission::findOrFail($id);
        [$dd,$mm,$yy,$key,$col] = $this->parseAndKey($submission->submitted_date->format('Y-m-d'));

        $employees = Employee::where('employee_role',$submission->role_id)->get();
        DB::beginTransaction();
        try {
            $absences = EmployeeAttendanceAbsence::whereIn('employee_id',$employees->pluck('employee_id'))->get();
            foreach ($absences as $rec) {
                $map = $this->toAssoc($rec->{$col} ?? []);
                unset($map[$key]);
                $rec->{$col} = $this->toList($map);
                $rec->save();
            }
            $submission->delete();
            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json(['message'=>'Failed','error'=>$e->getMessage()],500);
        }

        return response()->json(['message'=>'Submission deleted']);
    }

    // ================= Helpers =================

    private function parseAndKey(string $date): array
    {
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/',$date)) {
            $c=Carbon::createFromFormat('Y-m-d',$date);
        } elseif (preg_match('/^\d{2}-\d{2}-\d{4}$/',$date)) {
            $c=Carbon::createFromFormat('d-m-Y',$date);
        } else {
            abort(422,'Invalid date format. Use YYYY-MM-DD or DD-MM-YYYY.');
        }
        $dd=sprintf('%02d',$c->day);
        $mm=(int)$c->month;
        $yy=(int)$c->year;
        $key=$dd.'-'.sprintf('%02d',$mm).'-'.$yy;
        $col=$this->monthColumn($mm);
        return [$dd,$mm,$yy,$key,$col];
    }

    private function monthColumn(int $m): string
    {
        return [1=>'jan',2=>'feb',3=>'mar',4=>'apr',5=>'may',6=>'jun',7=>'jul',8=>'aug',9=>'sep',10=>'oct',11=>'nov',12=>'dec'][$m];
    }

    private function toAssoc(array $list): array
    {
        $assoc=[];
        foreach ($list as $item) {
            if (!is_string($item)) continue;
            $parts=explode('=',$item);
            if (count($parts)===2) $assoc[$parts[0]]=(int)$parts[1];
        }
        ksort($assoc);
        return $assoc;
    }

    private function toList(array $assoc): array
    {
        ksort($assoc);
        $out=[];
        foreach ($assoc as $k=>$v) $out[]=$k.'='.(int)$v;
        return $out;
    }
}

