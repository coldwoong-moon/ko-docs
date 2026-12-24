<!-- 원문: https://www.postgresql.org/docs/19/manage-ag-templatedbs.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 22.3. 템플릿 데이터베이스 {#MANAGE-AG-TEMPLATEDBS}

`CREATE DATABASE`는 실제로 기존 데이터베이스를 복사하는 방식으로 작동합니다. 기본적으로 `template1`이라는 표준 시스템 데이터베이스를 복사합니다. 따라서 그 데이터베이스는 새 데이터베이스를 만드는 "템플릿"입니다. `template1`에 객체를 추가하면 이후에 생성되는 사용자 데이터베이스에 그 객체가 복사됩니다. 이 동작을 사용하면 데이터베이스의 표준 객체 집합을 사이트별로 수정할 수 있습니다. 예를 들어 절차적 언어 PL/Perl을 `template1`에 설치하면, 사용자 데이터베이스를 생성할 때 별도의 조치를 하지 않아도 그 데이터베이스에서 자동으로 사용할 수 있습니다.

하지만 `CREATE DATABASE`는 원본 데이터베이스에 연결된 데이터베이스 수준의 `GRANT` 권한을 복사하지 않습니다. 새 데이터베이스는 기본 데이터베이스 수준 권한을 가집니다.

`template0`이라는 두 번째 표준 시스템 데이터베이스가 있습니다. 이 데이터베이스에는 `template1`의 초기 내용과 같은 데이터, 즉 사용 중인 PostgreSQL 버전이 미리 정의한 표준 객체만 들어 있습니다. 데이터베이스 클러스터를 초기화한 후에는 `template0`을 절대 변경해서는 안 됩니다. `template1` 대신 `template0`을 복사하도록 `CREATE DATABASE`에 지시하면, `template1`의 사이트별 추가 사항이 전혀 없는 "손대지 않은" 사용자 데이터베이스(사용자 정의 객체가 없고 시스템 객체가 변경되지 않은 데이터베이스)를 생성할 수 있습니다. 이는 `pg_dump` 덤프를 복원할 때 특히 편리합니다. 나중에 `template1`에 추가되었을 수 있는 객체와 충돌하지 않고 덤프된 데이터베이스의 올바른 내용을 다시 만들려면, 덤프 스크립트를 손대지 않은 데이터베이스에 복원해야 합니다.

`template1` 대신 `template0`을 복사하는 또 다른 흔한 이유는, `template0`을 복사할 때는 새로운 인코딩과 로캘 설정을 지정할 수 있지만 `template1`의 사본은 그것과 같은 설정을 사용해야 하기 때문입니다. `template1`에는 특정 인코딩이나 로캘에 한정된 데이터가 들어 있을 수 있지만, `template0`에는 그런 데이터가 없다고 알려져 있기 때문입니다.

`template0`을 복사하여 데이터베이스를 생성하려면 다음을 사용합니다.

```sql
CREATE DATABASE dbname TEMPLATE template0;
```

위는 SQL 환경에서 실행하는 방법이고, 다음은

```text
createdb -T template0 dbname
```

셸에서 실행하는 방법입니다.

추가 템플릿 데이터베이스를 생성할 수 있으며, 실제로 `CREATE DATABASE`의 템플릿으로 이름을 지정하여 클러스터의 어떤 데이터베이스든 복사할 수 있습니다. 하지만 이것이 (아직) 범용 "`COPY DATABASE`" 기능으로 만들어진 것은 아니라는 점을 이해하는 것이 중요합니다. 주된 제한은 원본 데이터베이스를 복사하는 동안 다른 세션이 연결되어 있을 수 없다는 것입니다. `CREATE DATABASE`는 시작할 때 다른 연결이 존재하면 실패하며, 복사 작업 중에는 원본 데이터베이스에 대한 새 연결이 차단됩니다.

`pg_database`에는 각 데이터베이스에 대한 두 가지 유용한 플래그인 `datistemplate`와 `datallowconn` 열이 있습니다. `datistemplate`는 데이터베이스가 `CREATE DATABASE`의 템플릿으로 만들어졌음을 나타내도록 설정할 수 있습니다. 이 플래그가 설정되어 있으면 `CREATEDB` 권한이 있는 모든 사용자가 데이터베이스를 복제할 수 있고, 설정되어 있지 않으면 슈퍼유저와 데이터베이스 소유자만 복제할 수 있습니다. `datallowconn`이 false이면 그 데이터베이스에 대한 새 연결이 허용되지 않습니다(하지만 플래그를 false로 설정하는 것만으로 기존 세션이 종료되지는 않습니다). `template0` 데이터베이스는 수정을 막기 위해 일반적으로 `datallowconn = false`로 표시됩니다. `template0`과 `template1`은 모두 항상 `datistemplate = true`로 표시되어 있어야 합니다.

!!! note "Note"

    `template1`과 `template0`에는, 이름 `template1`이 `CREATE DATABASE`의 기본 원본 데이터베이스 이름이라는 사실 외에 특별한 지위가 없습니다. 예를 들어 `template1`을 삭제하고 `template0`에서 다시 생성해도 나쁜 영향이 없습니다. `template1`에 부주의하게 불필요한 것을 잔뜩 추가했다면 이렇게 하는 것이 좋을 수 있습니다. (`template1`을 삭제하려면 `pg_database.datistemplate = false`여야 합니다.)

    `postgres` 데이터베이스도 데이터베이스 클러스터를 초기화할 때 생성됩니다. 이 데이터베이스는 사용자와 애플리케이션이 연결할 기본 데이터베이스입니다. 단순히 `template1`의 사본이며 필요하면 삭제하고 다시 생성할 수 있습니다.
