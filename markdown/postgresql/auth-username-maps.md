<!-- 원문: https://www.postgresql.org/docs/19/auth-username-maps.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 20.2. 사용자 이름 맵 {#AUTH-USERNAME-MAPS}

Ident나 GSSAPI 같은 외부 인증 시스템을 사용할 때는 연결을 시작한 운영 체제 사용자의 이름이 사용할 데이터베이스 사용자(역할)와 다를 수 있습니다. 이런 경우 사용자 이름 맵을 적용하여 운영 체제 사용자 이름을 데이터베이스 사용자에 매핑할 수 있습니다. 사용자 이름 매핑을 사용하려면 `pg_hba.conf`의 옵션 필드에 `map`=`map-name`을 지정합니다. 이 옵션은 외부 사용자 이름을 받는 모든 인증 방법에서 지원됩니다. 연결마다 다른 매핑이 필요할 수 있으므로, 각 연결에 어떤 맵을 사용할지 나타내기 위해 사용할 맵의 이름을 `pg_hba.conf`의 `map-name` 매개변수에 지정합니다.

사용자 이름 맵은 ident 맵 파일에 정의하며, 이 파일은 기본적으로 이름이 `pg_ident.conf`이고 클러스터의 데이터 디렉터리에 저장됩니다. (하지만 맵 파일을 다른 곳에 둘 수도 있습니다. [ident_file](runtime-config-file-locations.md#GUC-IDENT-FILE) 구성 매개변수를 참고하세요.) ident 맵 파일에는 다음과 같은 일반적인 형식의 줄이 들어 있습니다.

```text
map-name system-username database-username
include file
include_if_exists file
include_dir directory
```

주석, 공백, 줄 잇기는 `pg_hba.conf`와 같은 방식으로 처리됩니다. `map-name`은 `pg_hba.conf`에서 이 매핑을 참조하는 데 사용할 임의의 이름입니다. 다른 두 필드는 운영 체제 사용자 이름과 그에 대응하는 데이터베이스 사용자 이름을 지정합니다. 같은 `map-name`을 반복해서 사용하여 하나의 맵 안에 여러 사용자 매핑을 지정할 수 있습니다.

`pg_hba.conf`와 마찬가지로 이 파일의 줄도 같은 규칙을 따르는 포함 지시문일 수 있습니다.

`pg_ident.conf` 파일은 시작할 때와 주 서버 프로세스가 SIGHUP 신호를 받을 때 읽습니다. 활성 시스템에서 파일을 편집하면, 파일을 다시 읽도록 (`pg_ctl reload`를 사용하거나, SQL 함수 `pg_reload_conf()`를 호출하거나, `kill -HUP`를 사용하여) postmaster에 신호를 보내야 합니다.

시스템 뷰 [`pg_ident_file_mappings`](https://www.postgresql.org/docs/19/view-pg-ident-file-mappings.html)는 `pg_ident.conf` 파일의 변경 사항을 미리 테스트하거나, 파일을 로드해도 원하는 효과가 나타나지 않을 때 문제를 진단하는 데 도움이 될 수 있습니다. 뷰에서 `error` 필드가 null이 아닌 행은 파일의 해당 줄에 문제가 있음을 나타냅니다.

주어진 운영 체제 사용자가 몇 명의 데이터베이스 사용자에 대응할 수 있는지에 대한 제한은 없으며, 그 반대도 마찬가지입니다. 따라서 맵의 항목은 둘이 동등하다는 뜻이 아니라 "이 운영 체제 사용자가 이 데이터베이스 사용자로 연결하도록 허용됨"을 의미한다고 생각해야 합니다. 외부 인증 시스템에서 얻은 사용자 이름과 사용자가 연결하려고 요청한 데이터베이스 사용자 이름을 짝짓는 맵 항목이 하나라도 있으면 연결이 허용됩니다. `database-username`으로 값 `all`을 사용하여, `system-username`이 일치하면 이 사용자가 기존 데이터베이스 사용자 중 누구로든 로그인할 수 있도록 지정할 수 있습니다. `all`을 따옴표로 감싸면 키워드의 특별한 의미가 없어집니다.

`database-username`이 `+` 문자로 시작하면, `pg_hba.conf`에서 `+`로 시작하는 사용자 이름을 처리하는 것과 비슷하게, 운영 체제 사용자는 그 역할에 속한 모든 사용자로 로그인할 수 있습니다. 따라서 `+` 표시는 "이 역할의 직접 또는 간접 멤버인 모든 역할과 일치"를 의미하고, `+` 표시가 없는 이름은 그 특정 역할과만 일치합니다. `+`로 시작하는 사용자 이름을 따옴표로 감싸면 `+`의 특별한 의미가 없어집니다.

`system-username` 필드가 슬래시(`/`)로 시작하면 필드의 나머지 부분은 정규 표현식으로 취급됩니다. (PostgreSQL의 정규 표현식 구문에 대한 자세한 내용은 [9.7.3.2절](functions-matching.md#POSIX-SYNTAX-DETAILS)을 참고하세요.) 정규 표현식에는 단일 캡처, 즉 괄호로 묶은 부분 표현식이 하나 포함될 수 있습니다. 그러면 시스템 사용자 이름에서 캡처와 일치한 부분을 `database-username` 필드에서 `\1`(역슬래시-1)로 참조할 수 있습니다. 이렇게 하면 한 줄로 여러 사용자 이름을 매핑할 수 있으며, 특히 단순한 구문 치환에 유용합니다. 예를 들어 다음 항목은

```text
mymap   /^(.*)@mydomain\.com$      \1
mymap   /^(.*)@otherdomain\.com$   guest
```

시스템 사용자 이름이 `@mydomain.com`으로 끝나는 사용자에 대해 도메인 부분을 제거하고, 시스템 이름이 `@otherdomain.com`으로 끝나는 모든 사용자가 `guest`로 로그인할 수 있게 합니다. `\1`이 포함된 `database-username`을 따옴표로 감싸도 `\1`의 특별한 의미가 *없어지지 않습니다*.

`database-username` 필드가 슬래시(`/`)로 시작하면 필드의 나머지 부분은 정규 표현식으로 취급됩니다. `database-username` 필드가 정규 표현식이면, 그 안에서 `\1`을 사용하여 `system-username` 필드의 캡처를 참조할 수 없습니다.

!!! tip "Tip"

    기본적으로 정규 표현식은 문자열의 일부와만 일치해도 된다는 점을 기억하세요. 위의 예에서처럼 `^`와 `$`를 사용하여 전체 시스템 사용자 이름과 일치하도록 강제하는 것이 보통 현명합니다.

[예제 20.1](auth-pg-hba-conf.md#EXAMPLE-PG-HBA.CONF)의 `pg_hba.conf` 파일과 함께 사용할 수 있는 `pg_ident.conf` 파일이 [예제 20.2](#EXAMPLE-PG-IDENT.CONF)에 나와 있습니다. 이 예에서 192.168 네트워크의 머신에 로그인한 사용자 중 운영 체제 사용자 이름이 `bryanh`, `ann`, `robert`가 아닌 사람에게는 접근이 허용되지 않습니다. Unix 사용자 `robert`는 PostgreSQL 사용자 `bob`으로 연결하려고 할 때만 접근이 허용되며, `robert`나 다른 누구로도 접근할 수 없습니다. `ann`은 `ann`으로만 연결할 수 있습니다. 사용자 `bryanh`는 `bryanh`나 `guest1`로 연결할 수 있습니다.

<a id="EXAMPLE-PG-IDENT.CONF"></a>**예제 20.2. `pg_ident.conf` 파일의 예**

```bash
# MAPNAME       SYSTEM-USERNAME         PG-USERNAME

omicron         bryanh                  bryanh
omicron         ann                     ann
# bob has user name robert on these machines
omicron         robert                  bob
# bryanh can also connect as guest1
omicron         bryanh                  guest1
```
