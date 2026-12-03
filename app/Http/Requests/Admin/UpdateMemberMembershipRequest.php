<?php

namespace App\Http\Requests\Admin;

use App\Enums\MembershipTier;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMemberMembershipRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('admin') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'membership_tier' => ['required', Rule::enum(MembershipTier::class)],
            'is_verified_member' => ['required', 'boolean'],
            'job_title' => ['nullable', 'string', 'max:120'],
            'company' => ['nullable', 'string', 'max:120'],
            'city' => ['nullable', 'string', 'max:100'],
        ];
    }
}
