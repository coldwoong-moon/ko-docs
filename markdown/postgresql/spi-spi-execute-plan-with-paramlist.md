<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-execute-plan-with-paramlist.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_execute_plan_with_paramlist {#SPI-SPI-EXECUTE-PLAN-WITH-PARAMLIST}

SPI_execute_plan_with_paramlist: `SPI_prepare`로 준비한 문을 실행합니다

## 개요

```text
int SPI_execute_plan_with_paramlist(SPIPlanPtr plan,
                                    ParamListInfo params,
                                    bool read_only,
                                    long count)
```

## 설명

`SPI_execute_plan_with_paramlist`는 `SPI_prepare`로 준비한 문을 실행합니다. 이 함수는 쿼리에 전달할 매개변수 값에 관한 정보를 다르게 제시한다는 점을 제외하면 `SPI_execute_plan`과 동등합니다. `ParamListInfo` 표현은 이미 그 형식으로 사용할 수 있는 값을 전달할 때 편리할 수 있습니다. `ParamListInfo`에 지정된 훅 함수를 통해 동적 매개변수 집합을 사용하는 것도 지원합니다.

이 함수는 이제 `SPI_execute_plan_extended`를 위해 사용 중단되었습니다.

## 인수

`SPIPlanPtr plan`
:   (`SPI_prepare`가 반환한) 준비된 문

`ParamListInfo params`
:   매개변수의 타입과 값이 들어 있는 데이터 구조. 없으면 NULL

`bool read_only`
:   읽기 전용 실행이면 `true`

`long count`
:   반환할 행의 최대 개수, 또는 제한이 없으면 `0`

## 반환 값

반환 값은 `SPI_execute_plan`과 같습니다.

성공하면 `SPI_processed`와 `SPI_tuptable`은 `SPI_execute_plan`에서처럼 설정됩니다.
