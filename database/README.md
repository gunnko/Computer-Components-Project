# Database

PostgreSQL database name: `ecommercedb` (see backend/src/main/resources/application.properties).

## Create a backup (before submitting)

Put the dump file into this folder with:

```
pg_dump -U postgres -h localhost -p 5432 -d ecommercedb -F c -f ecommercedb_backup.dump
```

## Restore

```
createdb -U postgres ecommercedb
pg_restore -U postgres -h localhost -p 5432 -d ecommercedb ecommercedb_backup.dump
```

Note: Hibernate (`ddl-auto=update`) creates the tables automatically and
`DataSeeder` adds the sample products on the first start.
