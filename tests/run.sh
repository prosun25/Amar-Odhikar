#!/usr/bin/env bash
# Usage: npm run build && MONGODB_URI=mongodb://127.0.0.1:27017 npm test   (THROWAWAY local database only)
set -u
cd "$(dirname "$0")/.."
case "${MONGODB_URI:-}" in mongodb://127.0.0.1*|mongodb://localhost*) ;; *) echo "Set MONGODB_URI to a local test MongoDB."; exit 1;; esac
base="${MONGODB_URI%/}"
export JWT_SECRET="test-only-secret-test-only-secret" CLOUDINARY_CLOUD_NAME= CLOUDINARY_API_KEY= CLOUDINARY_API_SECRET=
export ADMIN_EMAIL="owner@example.com" ADMIN_PASSWORD="test-admin-password"
pids=()
start() { # port database demo
  if curl -s -o /dev/null "localhost:$1"; then echo "Port $1 is busy; stop that server first."; exit 1; fi
  MONGODB_URI="$base/$2" DEMO_MODE="$3" node node_modules/next/dist/bin/next start -p "$1" > "/tmp/ao-test-$1.log" 2>&1 &
  pids+=($!)
  for _ in $(seq 60); do curl -s -o /dev/null "localhost:$1" && return; sleep 0.5; done
  echo "Server on port $1 did not start."; exit 1
}
trap 'kill "${pids[@]}" 2>/dev/null' EXIT
start 3100 "ao_test_demo_$$" true
start 3101 "ao_test_prod_$$" false
node --experimental-strip-types --test --test-reporter=spec --test-concurrency=1 tests/*.test.mjs
