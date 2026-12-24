<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-is-cursor-plan.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_is_cursor_plan {#SPI-SPI-IS-CURSOR-PLAN}

SPI_is_cursor_plan: `SPI_prepare`로 준비한 문을 `SPI_cursor_open`과 함께 사용할 수 있으면 `true`를 반환합니다

## 개요

```text
bool SPI_is_cursor_plan(SPIPlanPtr plan)
```

## 설명

`SPI_is_cursor_plan`은 `SPI_prepare`로 준비한 문을 `SPI_cursor_open`에 인수로 전달할 수 있으면 `true`를, 그렇지 않으면 `false`를 반환합니다. 기준은 `plan`이 단일 명령을 나타내고 이 명령이 호출자에게 튜플을 반환하는 것입니다. 예를 들어 `SELECT`는 `INTO` 절이 들어 있지 않으면 허용되고, `UPDATE`는 `RETURNING` 절이 들어 있는 경우에만 허용됩니다.

## 인수

`SPIPlanPtr plan`
:   (`SPI_prepare`가 반환한) 준비된 문

## 반환 값

`plan`이 커서를 생성할 수 있는지를 나타내는 `true` 또는 `false`이며, `SPI_result`는 0으로 설정됩니다. 답을 판단할 수 없으면(예를 들어 `plan`이 `NULL`이거나 유효하지 않은 경우, 또는 SPI에 연결되지 않은 상태에서 호출한 경우) `SPI_result`는 적절한 오류 코드로 설정되고 `false`가 반환됩니다.
