#!/bin/sh

# This script runs inside the container when it starts.

echo "========================================="
echo "==      DUMPING ENV VARIABLES          =="
echo "========================================="

# The 'printenv' command prints all environment variables
# that the container has received from the host (Railway).
printenv

echo "========================================="
echo "==   STARTING NODE APPLICATION         =="
echo "========================================="

# Now, execute the main application
node index.js