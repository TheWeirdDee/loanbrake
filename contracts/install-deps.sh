#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"
forge install --no-git foundry-rs/forge-std@v1.17.0 OpenZeppelin/openzeppelin-contracts@v5.1.0
