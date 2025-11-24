#!/usr/bin/env bash
# run postgres locally and start backend and frontend with env from backend/.env.example
export $(cat backend/.env.example | xargs)
# create mnt-data from uploaded file
mkdir -p mnt-data
# copy uploaded workbook into place if exists in /mnt/data
if [ -f /mnt/data/Stallion\ TMT\ Stock.xlsx ]; then
  cp "/mnt/data/Stallion TMT Stock.xlsx" mnt-data/
  echo "copied workbook to mnt-data/"
fi

docker-compose up --build
