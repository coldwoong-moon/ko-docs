<!-- 원문: https://www.postgresql.org/docs/19/app-pgwalsummary.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# pg_walsummary {#APP-PGWALSUMMARY}

pg_walsummary: WAL 요약 파일의 내용을 출력합니다

## 개요

```text
pg_walsummary [option]... [filename]...
```

## 설명

pg_walsummary는 WAL 요약 파일의 내용을 출력하는 데 사용합니다. 이 바이너리 파일은 데이터 디렉터리의 `pg_wal/summaries` 하위 디렉터리에 있으며, 이 도구를 사용하여 텍스트로 변환할 수 있습니다. WAL 요약 파일은 주로 [증분 백업](continuous-archiving.md#BACKUP-INCREMENTAL-BACKUP)을 지원하기 위해 존재하므로 보통은 이 작업이 필요하지 않지만, 디버깅 목적에는 유용할 수 있습니다.

WAL 요약 파일은 테이블스페이스 OID, 릴레이션 OID, 릴레이션 포크로 인덱싱됩니다. 각 릴레이션 포크마다, 파일에 요약된 범위 안에서 WAL이 수정한 블록의 목록을 저장합니다. "제한 블록"도 저장할 수 있습니다. 제한 블록은 관련 WAL 범위 안에서 릴레이션 포크가 만들어졌거나 잘렸으면 0이고, 그렇지 않으면 릴레이션 포크가 잘린 가장 짧은 길이입니다. 관련 WAL 범위 안에서 릴레이션 포크가 만들어지거나 삭제되거나 잘리지 않았으면, 제한 블록은 정의되지 않거나 무한이며 이 도구가 출력하지 않습니다.

## 옵션

`filename`
:   데이터 디렉터리의 `pg_wal/summaries` 하위 디렉터리에 있는 WAL 요약 파일의 이름을 지정합니다.

`-i`
`--individual`
:   기본적으로 `pg_walsummary`는 하나 이상의 연속된 수정 블록 범위마다 한 줄의 출력을 출력합니다. 0부터 999까지의 모든 블록이 수정된 릴레이션이 1000개의 개별 줄이 아니라 한 줄의 출력만 생성하므로, 출력이 훨씬 간결해질 수 있습니다. 이 옵션은 수정된 모든 블록마다 별도의 출력 줄을 요청합니다.

`-q`
`--quiet`
:   오류를 제외하고 아무 출력도 출력하지 않습니다. 이는 WAL 요약 파일을 성공적으로 구문 분석할 수 있는지 알고 싶지만 내용에는 관심이 없을 때 유용할 수 있습니다.

`-V`
`--version`
:   버전 정보를 표시한 다음 종료합니다.

`-?`
`--help`
:   pg_walsummary 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

## 환경

환경 변수 `PG_COLOR`는 진단 메시지에 색을 사용할지 여부를 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

## 함께 보기

-   [pg_basebackup](app-pgbasebackup.md)
-   [pg_combinebackup](app-pgcombinebackup.md)
