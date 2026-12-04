<?php

return ['paths' => ['api/*'], 'allowed_methods' => ['GET', 'POST', 'OPTIONS'], 'allowed_origins' => [env('FRONTEND_URL', 'http://localhost:3000')], 'allowed_origins_patterns' => [], 'allowed_headers' => ['Content-Type', 'Accept'], 'exposed_headers' => ['Content-Disposition'], 'max_age' => 600, 'supports_credentials' => false];
