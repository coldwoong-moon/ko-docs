<!-- 원문: https://www.postgresql.org/docs/19/bki-structure.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 68.5. 부트스트랩 BKI 파일의 구조 {#BKI-STRUCTURE}

`open` 명령은 그 명령이 사용하는 테이블이 존재하고 열려는 테이블에 대한 항목이 그 테이블들에 있기 전에는 사용할 수 없습니다. (이러한 최소한의 테이블은 `pg_class`, `pg_attribute`, `pg_proc`, `pg_type`입니다.) 그 테이블들 자체를 채울 수 있도록, `bootstrap` 옵션을 사용한 `create`는 만든 테이블을 데이터 삽입을 위해 암시적으로 엽니다.

또한 `declare index`와 `declare toast` 명령은 필요한 시스템 카탈로그가 만들어지고 채워지기 전에는 사용할 수 없습니다.

따라서 `postgres.bki` 파일의 구조는 다음과 같아야 합니다.

1.  핵심 테이블 중 하나를 `create bootstrap`으로 만듭니다

2.  최소한 핵심 테이블을 설명하는 데이터를 `insert`로 삽입합니다

3.  `close`

4.  다른 핵심 테이블에 대해 반복합니다.

5.  핵심이 아닌 테이블을 `create`로 만듭니다(`bootstrap` 없이)

6.  `open`

7.  원하는 데이터를 `insert`로 삽입합니다

8.  `close`

9.  핵심이 아닌 다른 테이블에 대해 반복합니다.

10. 인덱스와 TOAST 테이블을 정의합니다.

11. `build indices`

문서화되지 않은 다른 순서 의존성이 틀림없이 있을 것입니다.
