<!-- 원문: https://www.postgresql.org/docs/19/app-pgverifybackup.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# pg_verifybackup {#APP-PGVERIFYBACKUP}

pg_verifybackup: PostgreSQL 클러스터의 베이스 백업의 무결성을 검증합니다

## 개요

```text
pg_verifybackup [option]...
```

## 설명

pg_verifybackup은 `pg_basebackup`을 사용하여 만든 데이터베이스 클러스터 백업의 무결성을, 백업 시점에 서버가 생성한 `backup_manifest`와 대조하여 검사하는 데 사용합니다. 백업은 "plain" 형식이나 "tar" 형식으로 저장되어 있을 수 있으며, 여기에는 pg_basebackup이 지원하는 모든 알고리즘으로 압축한 tar 형식 백업이 포함됩니다.

pg_verifybackup이 수행하는 검증에는 실행 중인 서버가 백업을 사용하려고 할 때 수행하는 모든 검사가 포함되지 않으며 포함될 수도 없다는 점에 유의하는 것이 중요합니다. 이 도구를 사용하더라도 여전히 테스트 복원을 수행하고, 그 결과 데이터베이스가 예상대로 동작하며 올바른 데이터가 들어 있는 것으로 보이는지 확인해야 합니다. 하지만 pg_verifybackup은 저장소 문제나 사용자 오류로 흔히 발생하는 많은 문제를 감지할 수 있습니다.

백업 검증은 네 단계로 진행됩니다. 첫째, `pg_verifybackup`은 `backup_manifest` 파일을 읽습니다. 그 파일이 존재하지 않거나, 읽을 수 없거나, 형식이 잘못되었거나, 시스템 식별자가 백업 디렉터리의 `pg_control`과 일치하지 않거나, 자체 내부 체크섬에 대한 검증에 실패하면 `pg_verifybackup`은 치명적인 오류와 함께 종료합니다.

둘째, `pg_verifybackup`은 아래에서 설명하는 몇 가지 예외를 제외하고, 현재 디스크에 저장된 데이터 파일이 서버가 보내려고 했던 데이터 파일과 정확히 같은지 확인하려고 시도합니다. 몇 가지 예외를 제외하고 추가 파일과 누락된 파일이 감지됩니다. `postgresql.auto.conf`, `standby.signal`, `recovery.signal`은 백업을 만드는 과정의 일부로 만들어지거나 수정되었을 수 있을 것으로 예상되므로, 이 단계에서는 이 파일들의 존재나 부재, 또는 수정 사항을 무시합니다. 또한 대상 디렉터리의 `backup_manifest` 파일이나 `pg_wal` 안에 있는 것들은 백업 매니페스트 목록에 없지만, 이에 대해서도 문제를 제기하지 않습니다. 파일만 검사합니다. 디렉터리의 존재나 부재는 간접적인 경우를 제외하고 확인하지 않습니다. 즉 디렉터리가 누락되었으면 그 안에 있어야 할 파일도 반드시 누락됩니다.

다음으로 `pg_verifybackup`은 모든 파일의 체크섬을 계산하고, 그 체크섬을 매니페스트의 값과 비교하고, 계산된 체크섬이 매니페스트에 저장된 체크섬과 일치하지 않는 파일에 대해 오류를 냅니다. 이전 단계에서 오류가 발생한 파일은 이미 문제가 있는 것으로 알려져 있으므로 이 단계를 수행하지 않습니다. 이전 단계에서 무시한 파일은 이 단계에서도 무시합니다.

마지막으로 `pg_verifybackup`은 매니페스트를 사용하여, 백업을 복구하는 데 필요한 미리 쓰기 로그 레코드가 존재하고 이를 읽고 구문 분석할 수 있는지 확인합니다. `backup_manifest`에는 어떤 미리 쓰기 로그 레코드가 필요한지에 관한 정보가 들어 있으며, `pg_verifybackup`은 그 정보를 사용하여 `pg_waldump`를 호출해 그 미리 쓰기 로그 레코드를 구문 분석합니다. `--quiet` 플래그가 사용되므로 `pg_waldump`는 다른 출력을 생성하지 않고 오류만 보고합니다. 이 수준의 검증은 파일이 누락되었거나 내부 체크섬이 일치하지 않는 파일과 같은 명백한 문제를 감지하기에는 충분하지만, 복구를 시도할 때 발생할 수 있는 모든 문제를 감지할 만큼 광범위하지는 않습니다. 예를 들어 체크섬은 올바르지만 무의미한 동작을 지정하는 미리 쓰기 로그 레코드를 생성하는 서버 버그는 이 방법으로 감지할 수 없습니다.

백업을 복구하는 데 필요하지 않은 추가 WAL 파일이 있으면 이 도구가 검사하지 않는다는 점에 유의하세요. 하지만 그 목적으로 `pg_waldump`를 따로 호출할 수 있습니다. 또한 WAL 검증은 버전에 따라 다르다는 점에도 유의하세요. 검사하는 백업에 해당하는 버전의 `pg_verifybackup`을, 따라서 해당 버전의 `pg_waldump`를 사용해야 합니다. 반면 데이터 파일 무결성 검사는 `backup_manifest` 파일을 생성하는 모든 버전의 서버에서 동작합니다.

## 옵션

pg_verifybackup은 다음 명령줄 인수를 받습니다.

`-e`
`--exit-on-error`
:   백업의 문제가 감지되는 즉시 종료합니다. 이 옵션을 지정하지 않으면 `pg_verifybackup`은 문제가 감지된 후에도 백업을 계속 검사하고, 감지된 모든 문제를 오류로 보고합니다.

`-F format`
`--format=format`
:   백업의 형식을 지정합니다. `format`은 다음 가운데 하나일 수 있습니다.

    `p`
    `plain`
    :   백업은 원본 서버의 데이터 디렉터리 및 테이블스페이스와 같은 구조의 일반 파일로 구성됩니다.

    `t`
    `tar`
    :   백업은 압축되어 있을 수 있는 tar 파일로 구성됩니다. 유효한 백업에는 `base.tar`라는 파일에 있는 기본 데이터 디렉터리, `pg_wal.tar`에 있는 WAL 파일, 그리고 테이블스페이스의 OID를 이름으로 한 각 테이블스페이스의 별도 tar 파일이 포함됩니다. 백업이 압축되어 있으면 각 파일 이름의 끝에 해당하는 압축 확장자가 추가됩니다.

`-i path`
`--ignore=path`
:   백업에 실제로 존재하는 데이터 파일의 목록을 `backup_manifest` 파일에 나열된 것과 비교할 때, 상대 경로 이름으로 표현한 지정한 파일이나 디렉터리를 무시합니다. 디렉터리를 지정하면 이 옵션은 그 위치를 루트로 하는 전체 하위 트리에 영향을 줍니다. 상대 경로 이름이 지정한 경로 이름과 일치하면 추가 파일, 누락된 파일, 파일 크기 차이, 체크섬 불일치에 관한 문제 제기가 억제됩니다. 이 옵션은 여러 번 지정할 수 있습니다.

`-m path`
`--manifest-path=path`
:   백업 디렉터리의 루트에 있는 매니페스트 파일이 아니라 지정한 경로의 매니페스트 파일을 사용합니다.

`-n`
`--no-parse-wal`
:   이 백업에서 복구하는 데 필요한 미리 쓰기 로그 데이터의 구문 분석을 시도하지 않습니다.

`-P`
`--progress`
:   진행 상황 보고를 활성화합니다. 이를 켜면 체크섬을 검증하는 동안 진행 상황 보고가 제공됩니다.

    이 옵션은 `--quiet` 옵션과 함께 사용할 수 없습니다.

`-q`
`--quiet`
:   백업이 성공적으로 검증되면 아무것도 출력하지 않습니다.

`-s`
`--skip-checksums`
:   데이터 파일 체크섬을 검증하지 않습니다. 파일의 존재나 부재와 파일의 크기는 여전히 검사합니다. 파일 자체를 읽을 필요가 없으므로 훨씬 빠릅니다.

`-w path`
`--wal-path=path`
`--wal-directory=path`(사용 중단됨)
:   `pg_wal`이 아니라 지정한 디렉터리나 tar 아카이브에 저장된 WAL 파일의 구문 분석을 시도합니다. 이는 백업이 WAL 아카이브와 별도의 위치에 저장되어 있는 경우 유용할 수 있습니다.

다른 옵션도 사용할 수 있습니다.

`-V`
`--version`
:   pg_verifybackup 버전을 출력하고 종료합니다.

`-?`
`--help`
:   pg_verifybackup 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

## 예제

`mydbserver`에 있는 서버의 베이스 백업을 만들고 백업의 무결성을 검증하려면 다음과 같이 합니다.

```bash
$ pg_basebackup -h mydbserver -D /usr/local/pgsql/data
$ pg_verifybackup /usr/local/pgsql/data
```

`mydbserver`에 있는 서버의 베이스 백업을 만들고, 매니페스트를 백업 디렉터리 밖의 어딘가로 옮긴 다음 백업을 검증하려면 다음과 같이 합니다.

```bash
$ pg_basebackup -h mydbserver -D /usr/local/pgsql/backup1234
$ mv /usr/local/pgsql/backup1234/backup_manifest /my/secure/location/backup_manifest.1234
$ pg_verifybackup -m /my/secure/location/backup_manifest.1234 /usr/local/pgsql/backup1234
```

백업 디렉터리에 수동으로 추가한 파일을 무시하고 체크섬 검증도 건너뛰면서 백업을 검증하려면 다음과 같이 합니다.

```bash
$ pg_basebackup -h mydbserver -D /usr/local/pgsql/data
$ edit /usr/local/pgsql/data/note.to.self
$ pg_verifybackup --ignore=note.to.self --skip-checksums /usr/local/pgsql/data
```

## 함께 보기

-   [pg_basebackup](app-pgbasebackup.md)
