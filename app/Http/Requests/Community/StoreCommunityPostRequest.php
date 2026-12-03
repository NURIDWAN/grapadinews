<?php

namespace App\Http\Requests\Community;

use App\Enums\CommunityPostType;
use App\Enums\OpportunityCategory;
use App\Services\MembershipService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreCommunityPostRequest extends FormRequest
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
            'type' => ['required', Rule::enum(CommunityPostType::class)],
            'opportunity_category' => ['nullable', 'required_if:type,opportunity', Rule::enum(OpportunityCategory::class)],
            'title' => ['nullable', 'string', 'max:160'],
            'body' => ['required', 'string', 'max:5000'],
            'community_group_id' => ['nullable', 'integer', 'exists:community_groups,id'],
            'tags' => ['nullable', 'array', 'max:5'],
            'tags.*' => ['string', 'max:40'],
            'image' => ['nullable', 'image', 'mimes:jpeg,png,webp', 'max:4096'],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $plainBody = trim(strip_tags((string) $this->input('body', '')));
                if ($plainBody === '' && ! str_contains((string) $this->input('body', ''), '<img')) {
                    $validator->errors()->add('body', 'Konten postingan tidak boleh kosong.');
                }

                $user = $this->user();
                if ($user !== null && ! MembershipService::canCreateCommunityPost($user)) {
                    $validator->errors()->add(
                        'quota',
                        'Kuota 5 posting gratis Anda telah habis. Upgrade ke Premium Member (Rp10.000/bulan) untuk terus memposting.',
                    );
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'body.required' => 'Konten postingan tidak boleh kosong.',
            'opportunity_category.required_if' => 'Pilih kategori peluang bisnis terlebih dahulu.',
            'image.max' => 'Ukuran gambar maksimal 4MB.',
        ];
    }
}
