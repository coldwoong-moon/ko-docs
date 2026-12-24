<!-- 원문: https://www.postgresql.org/docs/19/sql-reset.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# RESET {#SQL-RESET}

RESET: 런타임 매개변수의 값을 기본값으로 복원합니다

## 개요

```text
RESET configuration_parameter
RESET ALL
```

## 설명

`RESET`은 런타임 매개변수를 기본값으로 복원합니다. `RESET`은 다음 명령의 다른 표기입니다.

```text
SET configuration_parameter TO DEFAULT
```

자세한 내용은 [SET](sql-set.md)을 참고하세요.

기본값은 현재 세션에서 매개변수에 대해 `SET`을 한 번도 실행하지 않았다면 매개변수가 가졌을 값으로 정의됩니다. 이 값의 실제 출처는 컴파일된 기본값, 구성 파일, 명령줄 옵션, 데이터베이스별 기본 설정이나 사용자별 기본 설정일 수 있습니다. 이는 "세션을 시작할 때 매개변수가 가졌던 값"으로 정의하는 것과 미묘하게 다릅니다. 값이 구성 파일에서 온 경우 현재 구성 파일에 지정된 값으로 재설정되기 때문입니다. 자세한 내용은 [19장](runtime-config.md)을 참고하세요.

`RESET`의 트랜잭션 동작은 `SET`과 같습니다. 트랜잭션을 롤백하면 그 효과가 취소됩니다.

## 매개변수

`configuration_parameter`
:   설정할 수 있는 런타임 매개변수의 이름입니다. 사용할 수 있는 매개변수는 [19장](runtime-config.md)과 [SET](sql-set.md) 참조 페이지에 설명되어 있습니다.

`ALL`
:   설정할 수 있는 모든 런타임 매개변수를 기본값으로 재설정합니다.

## 예제

`timezone` 구성 변수를 기본값으로 설정하려면 다음과 같이 합니다.

```text
RESET timezone;
```

## 호환성

`RESET`은 PostgreSQL 확장입니다.

## 함께 보기

-   [SET](sql-set.md)
-   [SHOW](sql-show.md)
