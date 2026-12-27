#!/usr/bin/env bash
set -eu
d=$(mktemp -d)
curl -fsSL https://downloads.wordpress.org/plugin/woocommerce.11.4.1.zip -o "$d/woo.zip"
unzip -q "$d/woo.zip" -d "$d/wc"
name="mtwc-$RANDOM-$$"
docker network create --internal "$name" >/dev/null
trap 'docker rm -fv "$name-wp" "$name-db" >/dev/null;docker network rm "$name" >/dev/null;rm -rf "$d"' EXIT
docker run --rm -d --network "$name" --name "$name-db" -e MARIADB_DATABASE=wp -e MARIADB_ROOT_PASSWORD=fixture mariadb:11 >/dev/null
docker run --rm -d --network "$name" --name "$name-wp" -e WORDPRESS_DB_HOST="$name-db" -e WORDPRESS_DB_NAME=wp -e WORDPRESS_DB_USER=root -e WORDPRESS_DB_PASSWORD=fixture -v "$d/wc/woocommerce:/var/www/html/wp-content/plugins/woocommerce:ro" -v "$PWD/integrations/woocommerce/merchant-tools-bsv:/var/www/html/wp-content/plugins/merchant-tools-bsv:ro" -v "$PWD/integrations/woocommerce/wp-test.php:/tmp/check.php:ro" wordpress:php8.3-apache >/dev/null
for i in {1..40};do if docker exec "$name-db" healthcheck.sh --connect --innodb_initialized >/dev/null 2>&1 && docker exec "$name-wp" test -e wp-config.php;then break;fi;sleep 1;done
docker exec -e MT_DISPOSABLE=1 "$name-wp" php -d zend.assertions=1 -d assert.exception=1 -d memory_limit=512M /tmp/check.php
