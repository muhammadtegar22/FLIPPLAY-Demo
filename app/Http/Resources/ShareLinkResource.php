<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ShareLinkResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $status = 'active';
        if ($this->isRevoked()) {
            $status = 'revoked';
        } elseif ($this->isExpired()) {
            $status = 'expired';
        }

        return [
            'id' => $this->id,
            'media_id' => $this->media_id,
            'token' => $this->token,
            'status' => $status,
            'is_active' => $status === 'active',
            'expires_at' => $this->expires_at,
            'revoked_at' => $this->revoked_at,
            'created_at' => $this->created_at,
            'media' => new MediaResource($this->whenLoaded('media')),
        ];
    }
}
