<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-exec.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_exec {#SPI-SPI-EXEC}

SPI_exec: 읽기/쓰기 명령을 실행합니다

## 개요

```text
int SPI_exec(const char * command, long count)
```

## 설명

`SPI_exec`는 `SPI_execute`와 같으며, 후자의 `read_only` 매개변수를 항상 `false`로 취급합니다.

## 인수

`const char * command`
:   실행할 명령이 들어 있는 문자열

`long count`
:   반환할 행의 최대 개수, 또는 제한이 없으면 `0`

## 반환 값

`SPI_execute`를 참고하세요.
