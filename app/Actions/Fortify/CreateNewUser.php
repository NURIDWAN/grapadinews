<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use Illuminate\Support\Facades\Validator;
use Laravel\Fortify\Contracts\CreatesNewUsers;
use Spatie\Permission\Models\Role;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        Validator::make($input, [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
            'registration_role' => ['nullable', 'string', 'in:member,author'],
        ])->validate();

        return (new User)->getConnection()->transaction(function () use ($input): User {
            $user = User::create([
                'name' => $input['name'],
                'email' => $input['email'],
                'password' => $input['password'],
            ]);

            $role = ($input['registration_role'] ?? User::MEMBER_ROLE) === User::AUTHOR_ROLE
                ? User::AUTHOR_ROLE
                : User::MEMBER_ROLE;

            Role::findOrCreate($role, 'web');
            $user->assignRole($role);

            return $user;
        });
    }
}
