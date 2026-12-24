<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-modifytuple.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_modifytuple {#SPI-SPI-MODIFYTUPLE}

SPI_modifytuple: 주어진 행의 선택된 필드를 교체하여 행을 생성합니다

## 개요

```text
HeapTuple SPI_modifytuple(Relation rel, HeapTuple row, int ncols,
                          int * colnum, const Datum * values, const char * nulls)
```

## 설명

`SPI_modifytuple`은 선택된 열에 새 값을 대입하고 다른 위치에는 원래 행의 열을 복사하여 새 행을 생성합니다. 입력 행은 수정되지 않습니다. 새 행은 상위 실행기 컨텍스트에 반환됩니다.

이 함수는 SPI에 연결되어 있는 동안에만 사용할 수 있습니다. 그렇지 않으면 NULL을 반환하고 `SPI_result`를 `SPI_ERROR_UNCONNECTED`로 설정합니다.

## 인수

`Relation rel`
:   행의 행 디스크립터를 얻는 출처로만 사용됩니다. (행 디스크립터가 아니라 릴레이션을 전달하는 것은 잘못된 기능입니다.)

`HeapTuple row`
:   수정할 행

`int ncols`
:   변경할 열의 개수

`int * colnum`
:   변경할 열의 번호가 들어 있는, 길이가 `ncols`인 배열(열 번호는 1부터 시작)

`Datum * values`
:   지정한 열의 새 값이 들어 있는, 길이가 `ncols`인 배열

`const char * nulls`
:   어떤 새 값이 널인지 나타내는, 길이가 `ncols`인 배열

    `nulls`가 `NULL`이면 `SPI_modifytuple`은 널인 새 값이 없다고 가정합니다. 그렇지 않으면 `nulls` 배열의 각 항목은 해당 새 값이 널이 아니면 `' '`이고, 해당 새 값이 널이면 `'n'`이어야 합니다. (후자의 경우 해당 `values` 항목의 실제 값은 중요하지 않습니다.) `nulls`는 텍스트 문자열이 아니라 배열일 뿐이므로 `'\0'` 종료 문자가 필요하지 않다는 점에 유의하세요.

## 반환 값

수정 사항이 반영되고 상위 실행기 컨텍스트에 할당된 새 행이며, 오류가 발생하면 `NULL`(오류 표시는 `SPI_result`를 참고하세요)

오류가 발생하면 `SPI_result`는 다음과 같이 설정됩니다.

`SPI_ERROR_ARGUMENT`
:   `rel`이 `NULL`이거나, `row`가 `NULL`이거나, `ncols`가 0 이하이거나, `colnum`이 `NULL`이거나, `values`가 `NULL`인 경우.

`SPI_ERROR_NOATTRIBUTE`
:   `colnum`에 유효하지 않은 열 번호(0 이하이거나 `row`의 열 개수보다 큰 번호)가 들어 있는 경우

`SPI_ERROR_UNCONNECTED`
:   SPI가 활성 상태가 아닌 경우
