<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\User\StoreUserRequest;
use App\Http\Requests\User\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function __construct(
        protected UserRepositoryInterface $userRepository
    ) {}

    /**
     * Display a listing of system users (Admin only).
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['search', 'role', 'sort_by', 'sort_order']);
        $perPage = (int) $request->input('per_page', 10);

        $paginated = $this->userRepository->paginate($filters, $perPage);

        return $this->successResponse(
            UserResource::collection($paginated->items()),
            'Users retrieved successfully',
            200,
            [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ]
        );
    }

    /**
     * Store a newly created user (Admin only).
     */
    public function store(StoreUserRequest $request): JsonResponse
    {
        $user = $this->userRepository->create($request->validated());
        return $this->successResponse(new UserResource($user), 'User created successfully', 201);
    }

    /**
     * Display the specified user.
     */
    public function show(int $id): JsonResponse
    {
        $user = $this->userRepository->findById($id);

        if (!$user) {
            return $this->errorResponse('User not found', 404);
        }

        return $this->successResponse(new UserResource($user), 'User retrieved successfully');
    }

    /**
     * Update the specified user (Admin only).
     */
    public function update(UpdateUserRequest $request, int $id): JsonResponse
    {
        $user = $this->userRepository->findById($id);

        if (!$user) {
            return $this->errorResponse('User not found', 404);
        }

        $updatedUser = $this->userRepository->update($user, $request->validated());
        return $this->successResponse(new UserResource($updatedUser), 'User updated successfully');
    }

    /**
     * Remove the specified user (Admin only).
     */
    public function destroy(int $id, Request $request): JsonResponse
    {
        if ($request->user()->id === $id) {
            return $this->errorResponse('Cannot delete currently authenticated user.', 422);
        }

        $user = $this->userRepository->findById($id);

        if (!$user) {
            return $this->errorResponse('User not found', 404);
        }

        $this->userRepository->delete($user);
        return $this->successResponse(null, 'User deleted successfully');
    }
}
