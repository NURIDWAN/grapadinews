<?php

namespace App\Http\Requests\Community;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMembershipUpgradeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'duration_months' => ['required', 'integer', Rule::in([1, 3, 6, 12])],
            'payment_proof' => ['required', 'image', 'mimes:jpeg,png,webp', 'max:4096'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'duration_months.required' => 'Pilih durasi langganan Premium.',
            'duration_months.in' => 'Durasi langganan tidak valid.',
            'payment_proof.required' => 'Bukti pembayaran wajib diunggah.',
            'payment_proof.image' => 'Bukti pembayaran harus berupa gambar.',
            'payment_proof.max' => 'Ukuran gambar maksimal 4MB.',
        ];
    }
}
