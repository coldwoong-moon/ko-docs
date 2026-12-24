<!-- 원문: https://www.postgresql.org/docs/19/ecpg-pgtypes.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 34.6. pgtypes 라이브러리 {#ECPG-PGTYPES}

pgtypes 라이브러리는 PostgreSQL 데이터베이스 타입을 C 프로그램에서 사용할 수 있는 상응하는 C 타입에 매핑합니다. 또한 C 안에서, 즉 PostgreSQL 서버의 도움 없이 이러한 타입으로 기본적인 계산을 하는 함수도 제공합니다. 다음 예를 참고하세요.

```text
EXEC SQL BEGIN DECLARE SECTION;
   date date1;
   timestamp ts1, tsout;
   interval iv1;
   char *out;
EXEC SQL END DECLARE SECTION;

PGTYPESdate_today(&date1);
EXEC SQL SELECT started, duration INTO :ts1, :iv1 FROM datetbl WHERE d=:date1;
PGTYPEStimestamp_add_interval(&ts1, &iv1, &tsout);
out = PGTYPEStimestamp_to_asc(&tsout);
printf("Started + duration: %s\n", out);
PGTYPESchar_free(out);
```

## 34.6.1. 문자열 {#ECPG-PGTYPES-CSTRINGS}

`PGTYPESnumeric_to_asc` 같은 일부 함수는 새로 할당된 문자열에 대한 포인터를 반환합니다. 이러한 결과는 `free` 대신 `PGTYPESchar_free`로 해제해야 합니다. (이것은 메모리 할당과 해제를 때때로 같은 라이브러리에서 해야 하는 Windows에서만 중요합니다.)

## 34.6.2. numeric 타입 {#ECPG-PGTYPES-NUMERIC}

numeric 타입을 사용하면 임의 정밀도로 계산할 수 있습니다. PostgreSQL 서버의 상응하는 타입은 [8.1절](datatype-numeric.md)을 참고하세요. 임의 정밀도이므로 이 변수는 동적으로 늘어나고 줄어들 수 있어야 합니다. 그래서 numeric 변수는 `PGTYPESnumeric_new` 함수와 `PGTYPESnumeric_free` 함수를 사용하여 힙에만 생성할 수 있습니다. 비슷하지만 정밀도가 제한된 decimal 타입은 힙뿐 아니라 스택에도 생성할 수 있습니다.

다음 함수를 사용하여 numeric 타입을 다룰 수 있습니다.

<a id="ECPG-PGTYPES-NUMERIC-NEW"></a>`PGTYPESnumeric_new`
:   새로 할당된 numeric 변수에 대한 포인터를 요청합니다.

    ```text
    numeric *PGTYPESnumeric_new(void);
    ```

<a id="ECPG-PGTYPES-NUMERIC-FREE"></a>`PGTYPESnumeric_free`
:   numeric 타입을 해제하고 그 메모리를 모두 반환합니다.

    ```text
    void PGTYPESnumeric_free(numeric *var);
    ```

<a id="ECPG-PGTYPES-NUMERIC-FROM-ASC"></a>`PGTYPESnumeric_from_asc`
:   문자열 표기에서 numeric 타입을 파싱합니다.

    ```text
    numeric *PGTYPESnumeric_from_asc(char *str, char **endptr);
    ```

    유효한 형식의 예는 `-2`, `.794`, `+3.44`, `592.49E07`, `-32.84e-4`입니다. 값을 성공적으로 파싱할 수 있으면 유효한 포인터를 반환하고, 그렇지 않으면 NULL 포인터를 반환합니다. 현재 ECPG는 항상 문자열 전체를 파싱하므로, 유효하지 않은 첫 문자의 주소를 `*endptr`에 저장하는 것을 지원하지 않습니다. `endptr`은 NULL로 설정해도 안전합니다.

<a id="ECPG-PGTYPES-NUMERIC-TO-ASC"></a>`PGTYPESnumeric_to_asc`
:   numeric 타입 `num`의 문자열 표현이 들어 있는, `malloc`으로 할당된 문자열에 대한 포인터를 반환합니다.

    ```text
    char *PGTYPESnumeric_to_asc(numeric *num, int dscale);
    ```

    numeric 값은 필요하면 반올림하여 소수점 이하 `dscale`자리로 출력됩니다. 결과는 `PGTYPESchar_free()`로 해제해야 합니다.

<a id="ECPG-PGTYPES-NUMERIC-ADD"></a>`PGTYPESnumeric_add`
:   두 numeric 변수를 더하여 세 번째 변수에 넣습니다.

    ```text
    int PGTYPESnumeric_add(numeric *var1, numeric *var2, numeric *result);
    ```

    이 함수는 변수 `var1`과 `var2`를 더하여 결과 변수 `result`에 넣습니다. 성공하면 0을 반환하고, 오류가 발생하면 -1을 반환합니다.

<a id="ECPG-PGTYPES-NUMERIC-SUB"></a>`PGTYPESnumeric_sub`
:   두 numeric 변수를 빼고 결과를 세 번째 변수로 반환합니다.

    ```text
    int PGTYPESnumeric_sub(numeric *var1, numeric *var2, numeric *result);
    ```

    이 함수는 변수 `var1`에서 변수 `var2`를 뺍니다. 연산의 결과는 변수 `result`에 저장됩니다. 성공하면 0을 반환하고, 오류가 발생하면 -1을 반환합니다.

<a id="ECPG-PGTYPES-NUMERIC-MUL"></a>`PGTYPESnumeric_mul`
:   두 numeric 변수를 곱하고 결과를 세 번째 변수로 반환합니다.

    ```text
    int PGTYPESnumeric_mul(numeric *var1, numeric *var2, numeric *result);
    ```

    이 함수는 변수 `var1`과 `var2`를 곱합니다. 연산의 결과는 변수 `result`에 저장됩니다. 성공하면 0을 반환하고, 오류가 발생하면 -1을 반환합니다.

<a id="ECPG-PGTYPES-NUMERIC-DIV"></a>`PGTYPESnumeric_div`
:   두 numeric 변수를 나누고 결과를 세 번째 변수로 반환합니다.

    ```text
    int PGTYPESnumeric_div(numeric *var1, numeric *var2, numeric *result);
    ```

    이 함수는 변수 `var1`을 `var2`로 나눕니다. 연산의 결과는 변수 `result`에 저장됩니다. 성공하면 0을 반환하고, 오류가 발생하면 -1을 반환합니다.

<a id="ECPG-PGTYPES-NUMERIC-CMP"></a>`PGTYPESnumeric_cmp`
:   두 numeric 변수를 비교합니다.

    ```text
    int PGTYPESnumeric_cmp(numeric *var1, numeric *var2)
    ```

    이 함수는 두 numeric 변수를 비교합니다. 오류가 발생하면 `INT_MAX`를 반환합니다. 성공하면 다음 세 가지 결과 중 하나를 반환합니다.

    -   `var1`이 `var2`보다 크면 1

    -   `var1`이 `var2`보다 작으면 -1

    -   `var1`과 `var2`가 같으면 0

<a id="ECPG-PGTYPES-NUMERIC-FROM-INT"></a>`PGTYPESnumeric_from_int`
:   int 변수를 numeric 변수로 변환합니다.

    ```text
    int PGTYPESnumeric_from_int(signed int int_val, numeric *var);
    ```

    이 함수는 signed int 타입의 변수를 받아 numeric 변수 `var`에 저장합니다. 성공하면 0을 반환하고, 실패하면 -1을 반환합니다.

<a id="ECPG-PGTYPES-NUMERIC-FROM-LONG"></a>`PGTYPESnumeric_from_long`
:   long int 변수를 numeric 변수로 변환합니다.

    ```text
    int PGTYPESnumeric_from_long(signed long int long_val, numeric *var);
    ```

    이 함수는 signed long int 타입의 변수를 받아 numeric 변수 `var`에 저장합니다. 성공하면 0을 반환하고, 실패하면 -1을 반환합니다.

<a id="ECPG-PGTYPES-NUMERIC-COPY"></a>`PGTYPESnumeric_copy`
:   한 numeric 변수를 다른 numeric 변수로 복사합니다.

    ```text
    int PGTYPESnumeric_copy(numeric *src, numeric *dst);
    ```

    이 함수는 `src`가 가리키는 변수의 값을 `dst`가 가리키는 변수로 복사합니다. 성공하면 0을 반환하고, 오류가 발생하면 -1을 반환합니다.

<a id="ECPG-PGTYPES-NUMERIC-FROM-DOUBLE"></a>`PGTYPESnumeric_from_double`
:   double 타입의 변수를 numeric으로 변환합니다.

    ```text
    int  PGTYPESnumeric_from_double(double d, numeric *dst);
    ```

    이 함수는 double 타입의 변수를 받아 결과를 `dst`가 가리키는 변수에 저장합니다. 성공하면 0을 반환하고, 오류가 발생하면 -1을 반환합니다.

<a id="ECPG-PGTYPES-NUMERIC-TO-DOUBLE"></a>`PGTYPESnumeric_to_double`
:   numeric 타입의 변수를 double로 변환합니다.

    ```text
    int PGTYPESnumeric_to_double(numeric *nv, double *dp)
    ```

    이 함수는 `nv`가 가리키는 변수의 numeric 값을 `dp`가 가리키는 double 변수로 변환합니다. 성공하면 0을 반환하고, 오버플로를 포함한 오류가 발생하면 -1을 반환합니다. 오버플로가 발생하면 추가로 전역 변수 `errno`가 `PGTYPES_NUM_OVERFLOW`로 설정됩니다.

<a id="ECPG-PGTYPES-NUMERIC-TO-INT"></a>`PGTYPESnumeric_to_int`
:   numeric 타입의 변수를 int로 변환합니다.

    ```text
    int PGTYPESnumeric_to_int(numeric *nv, int *ip);
    ```

    이 함수는 `nv`가 가리키는 변수의 numeric 값을 `ip`가 가리키는 정수 변수로 변환합니다. 성공하면 0을 반환하고, 오버플로를 포함한 오류가 발생하면 -1을 반환합니다. 오버플로가 발생하면 추가로 전역 변수 `errno`가 `PGTYPES_NUM_OVERFLOW`로 설정됩니다.

<a id="ECPG-PGTYPES-NUMERIC-TO-LONG"></a>`PGTYPESnumeric_to_long`
:   numeric 타입의 변수를 long으로 변환합니다.

    ```text
    int PGTYPESnumeric_to_long(numeric *nv, long *lp);
    ```

    이 함수는 `nv`가 가리키는 변수의 numeric 값을 `lp`가 가리키는 long 정수 변수로 변환합니다. 성공하면 0을 반환하고, 오버플로와 언더플로를 포함한 오류가 발생하면 -1을 반환합니다. 오버플로가 발생하면 전역 변수 `errno`가 `PGTYPES_NUM_OVERFLOW`로 설정되고, 언더플로가 발생하면 `errno`가 `PGTYPES_NUM_UNDERFLOW`로 설정됩니다.

<a id="ECPG-PGTYPES-NUMERIC-TO-DECIMAL"></a>`PGTYPESnumeric_to_decimal`
:   numeric 타입의 변수를 decimal로 변환합니다.

    ```text
    int PGTYPESnumeric_to_decimal(numeric *src, decimal *dst);
    ```

    이 함수는 `src`가 가리키는 변수의 numeric 값을 `dst`가 가리키는 decimal 변수로 변환합니다. 성공하면 0을 반환하고, 오버플로를 포함한 오류가 발생하면 -1을 반환합니다. 오버플로가 발생하면 추가로 전역 변수 `errno`가 `PGTYPES_NUM_OVERFLOW`로 설정됩니다.

<a id="ECPG-PGTYPES-NUMERIC-FROM-DECIMAL"></a>`PGTYPESnumeric_from_decimal`
:   decimal 타입의 변수를 numeric으로 변환합니다.

    ```text
    int PGTYPESnumeric_from_decimal(decimal *src, numeric *dst);
    ```

    이 함수는 `src`가 가리키는 변수의 decimal 값을 `dst`가 가리키는 numeric 변수로 변환합니다. 성공하면 0을 반환하고, 오류가 발생하면 -1을 반환합니다. decimal 타입은 numeric 타입의 제한된 버전으로 구현되어 있으므로, 이 변환에서는 오버플로가 발생할 수 없습니다.

## 34.6.3. date 타입 {#ECPG-PGTYPES-DATE}

C의 date 타입을 사용하면 프로그램에서 SQL 타입 date의 데이터를 다룰 수 있습니다. PostgreSQL 서버의 상응하는 타입은 [8.5절](datatype-datetime.md)을 참고하세요.

다음 함수를 사용하여 date 타입을 다룰 수 있습니다.

<a id="PGTYPESDATEFROMTIMESTAMP"></a>`PGTYPESdate_from_timestamp`
:   타임스탬프에서 날짜 부분을 추출합니다.

    ```text
    date PGTYPESdate_from_timestamp(timestamp dt);
    ```

    이 함수는 타임스탬프를 유일한 인수로 받아, 이 타임스탬프에서 추출한 날짜 부분을 반환합니다.

<a id="PGTYPESDATEFROMASC"></a>`PGTYPESdate_from_asc`
:   텍스트 표현에서 날짜를 파싱합니다.

    ```text
    date PGTYPESdate_from_asc(char *str, char **endptr);
    ```

    이 함수는 C char\* 문자열 `str`과 C char\* 문자열에 대한 포인터 `endptr`을 받습니다. 현재 ECPG는 항상 문자열 전체를 파싱하므로, 유효하지 않은 첫 문자의 주소를 `*endptr`에 저장하는 것을 지원하지 않습니다. `endptr`은 NULL로 설정해도 안전합니다.

    이 함수는 항상 MDY 형식의 날짜를 가정하며, 현재 ECPG 안에서 이를 바꾸는 변수는 없다는 점에 유의하세요.

    [표 34.2](#ECPG-PGTYPESDATE-FROM-ASC-TABLE)는 허용되는 입력 형식을 보여 줍니다.

    <a id="ECPG-PGTYPESDATE-FROM-ASC-TABLE"></a>**표 34.2. `PGTYPESdate_from_asc`의 유효한 입력 형식**

    | 입력 | 결과 |
    | --- | --- |
    | `January 8, 1999` | `January 8, 1999` |
    | `1999-01-08` | `January 8, 1999` |
    | `1/8/1999` | `January 8, 1999` |
    | `1/18/1999` | `January 18, 1999` |
    | `01/02/03` | `February 1, 2003` |
    | `1999-Jan-08` | `January 8, 1999` |
    | `Jan-08-1999` | `January 8, 1999` |
    | `08-Jan-1999` | `January 8, 1999` |
    | `99-Jan-08` | `January 8, 1999` |
    | `08-Jan-99` | `January 8, 1999` |
    | `08-Jan-06` | `January 8, 2006` |
    | `Jan-08-99` | `January 8, 1999` |
    | `19990108` | `ISO 8601; January 8, 1999` |
    | `990108` | `ISO 8601; January 8, 1999` |
    | `1999.008` | `year and day of year` |
    | `J2451187` | `Julian day` |
    | `January 8, 99 BC` | `year 99 before the Common Era` |

<a id="PGTYPESDATETOASC"></a>`PGTYPESdate_to_asc`
:   date 변수의 텍스트 표현을 반환합니다.

    ```text
    char *PGTYPESdate_to_asc(date dDate);
    ```

    이 함수는 날짜 `dDate`를 유일한 매개변수로 받습니다. `1999-01-18` 형태, 즉 `YYYY-MM-DD` 형식으로 날짜를 출력합니다. 결과는 `PGTYPESchar_free()`로 해제해야 합니다.

<a id="PGTYPESDATEJULMDY"></a>`PGTYPESdate_julmdy`
:   date 타입의 변수에서 일, 월, 연도의 값을 추출합니다.

    ```text
    void PGTYPESdate_julmdy(date d, int *mdy);
    ```

    이 함수는 날짜 `d`와 정수 값 3개로 된 배열에 대한 포인터 `mdy`를 받습니다. 변수 이름은 순서를 나타냅니다. `mdy[0]`은 월의 숫자로 설정되고, `mdy[1]`은 일의 값으로 설정되며, `mdy[2]`에는 연도가 들어갑니다.

<a id="PGTYPESDATEMDYJUL"></a>`PGTYPESdate_mdyjul`
:   날짜의 일, 월, 연도를 지정하는 정수 3개로 된 배열에서 date 값을 생성합니다.

    ```text
    void PGTYPESdate_mdyjul(int *mdy, date *jdate);
    ```

    이 함수는 첫 번째 인수로 정수 3개로 된 배열(`mdy`)을 받고, 두 번째 인수로 연산의 결과를 담을 date 타입 변수에 대한 포인터를 받습니다.

<a id="PGTYPESDATEDAYOFWEEK"></a>`PGTYPESdate_dayofweek`
:   date 값의 요일을 나타내는 숫자를 반환합니다.

    ```text
    int PGTYPESdate_dayofweek(date d);
    ```

    이 함수는 date 변수 `d`를 유일한 인수로 받아 이 날짜의 요일을 나타내는 정수를 반환합니다.

    -   0 - 일요일

    -   1 - 월요일

    -   2 - 화요일

    -   3 - 수요일

    -   4 - 목요일

    -   5 - 금요일

    -   6 - 토요일

<a id="PGTYPESDATETODAY"></a>`PGTYPESdate_today`
:   현재 날짜를 얻습니다.

    ```text
    void PGTYPESdate_today(date *d);
    ```

    이 함수는 date 변수에 대한 포인터(`d`)를 받아 그 변수를 현재 날짜로 설정합니다.

<a id="PGTYPESDATEFMTASC"></a>`PGTYPESdate_fmt_asc`
:   형식 마스크를 사용하여 date 타입의 변수를 텍스트 표현으로 변환합니다.

    ```text
    int PGTYPESdate_fmt_asc(date dDate, char *fmtstring, char *outbuf);
    ```

    이 함수는 변환할 날짜(`dDate`), 형식 마스크(`fmtstring`), 날짜의 텍스트 표현을 담을 문자열(`outbuf`)을 받습니다.

    성공하면 0을 반환하고, 오류가 발생하면 음수 값을 반환합니다.

    사용할 수 있는 필드 지정자는 다음 리터럴입니다.

    -   `dd` - 월의 일 숫자입니다.

    -   `mm` - 연도의 월 숫자입니다.

    -   `yy` - 두 자리 숫자로 된 연도입니다.

    -   `yyyy` - 네 자리 숫자로 된 연도입니다.

    -   `ddd` - 요일 이름(약어)입니다.

    -   `mmm` - 월 이름(약어)입니다.

    다른 모든 문자는 출력 문자열에 1:1로 복사됩니다.

    [표 34.3](#ECPG-PGTYPESDATE-FMT-ASC-EXAMPLE-TABLE)은 몇 가지 가능한 형식을 보여 줍니다. 이를 통해 이 함수의 사용 방법을 짐작할 수 있습니다. 모든 출력 줄은 같은 날짜인 1959년 11월 23일을 기준으로 합니다.

    <a id="ECPG-PGTYPESDATE-FMT-ASC-EXAMPLE-TABLE"></a>**표 34.3. `PGTYPESdate_fmt_asc`의 유효한 입력 형식**

    | 형식 | 결과 |
    | --- | --- |
    | `mmddyy` | `112359` |
    | `ddmmyy` | `231159` |
    | `yymmdd` | `591123` |
    | `yy/mm/dd` | `59/11/23` |
    | `yy mm dd` | `59 11 23` |
    | `yy.mm.dd` | `59.11.23` |
    | `.mm.yyyy.dd.` | `.11.1959.23.` |
    | `mmm. dd, yyyy` | `Nov. 23, 1959` |
    | `mmm dd yyyy` | `Nov 23 1959` |
    | `yyyy dd mm` | `1959 23 11` |
    | `ddd, mmm. dd, yyyy` | `Mon, Nov. 23, 1959` |
    | `(ddd) mmm. dd, yyyy` | `(Mon) Nov. 23, 1959` |

<a id="PGTYPESDATEDEFMTASC"></a>`PGTYPESdate_defmt_asc`
:   형식 마스크를 사용하여 C `char*` 문자열을 date 타입의 값으로 변환합니다.

    ```text
    int PGTYPESdate_defmt_asc(date *d, char *fmt, char *str);
    ```

    이 함수는 연산의 결과를 담을 date 값에 대한 포인터(`d`), 날짜를 파싱하는 데 사용할 형식 마스크(`fmt`), 날짜의 텍스트 표현이 들어 있는 C char\* 문자열(`str`)을 받습니다. 텍스트 표현은 형식 마스크와 일치할 것으로 예상됩니다. 하지만 문자열이 형식 마스크와 1:1로 대응할 필요는 없습니다. 이 함수는 순서만 분석하며, 연도의 위치를 나타내는 리터럴 `yy` 또는 `yyyy`, 월의 위치를 나타내는 `mm`, 일의 위치를 나타내는 `dd`를 찾습니다.

    [표 34.4](#ECPG-RDEFMTDATE-EXAMPLE-TABLE)는 몇 가지 가능한 형식을 보여 줍니다. 이를 통해 이 함수의 사용 방법을 짐작할 수 있습니다.

    <a id="ECPG-RDEFMTDATE-EXAMPLE-TABLE"></a>**표 34.4. `rdefmtdate`의 유효한 입력 형식**

    | 형식 | 문자열 | 결과 |
    | --- | --- | --- |
    | `ddmmyy` | `21-2-54` | `1954-02-21` |
    | `ddmmyy` | `2-12-54` | `1954-12-02` |
    | `ddmmyy` | `20111954` | `1954-11-20` |
    | `ddmmyy` | `130464` | `1964-04-13` |
    | `mmm.dd.yyyy` | `MAR-12-1967` | `1967-03-12` |
    | `yy/mm/dd` | `1954, February 3rd` | `1954-02-03` |
    | `mmm.dd.yyyy` | `041269` | `1969-04-12` |
    | `yy/mm/dd` | `In the year 2525, in the month of July, mankind will be alive on the 28th day` | `2525-07-28` |
    | `dd-mm-yy` | `I said on the 28th of July in the year 2525` | `2525-07-28` |
    | `mmm.dd.yyyy` | `9/14/58` | `1958-09-14` |
    | `yy/mm/dd` | `47/03/29` | `1947-03-29` |
    | `mmm.dd.yyyy` | `oct 28 1975` | `1975-10-28` |
    | `mmddyy` | `Nov 14th, 1985` | `1985-11-14` |

## 34.6.4. timestamp 타입 {#ECPG-PGTYPES-TIMESTAMP}

C의 timestamp 타입을 사용하면 프로그램에서 SQL 타입 timestamp의 데이터를 다룰 수 있습니다. PostgreSQL 서버의 상응하는 타입은 [8.5절](datatype-datetime.md)을 참고하세요.

다음 함수를 사용하여 timestamp 타입을 다룰 수 있습니다.

<a id="PGTYPESTIMESTAMPFROMASC"></a>`PGTYPEStimestamp_from_asc`
:   타임스탬프를 텍스트 표현에서 timestamp 변수로 파싱합니다.

    ```text
    timestamp PGTYPEStimestamp_from_asc(char *str, char **endptr);
    ```

    이 함수는 파싱할 문자열(`str`)과 C char\*에 대한 포인터(`endptr`)를 받습니다. 현재 ECPG는 항상 문자열 전체를 파싱하므로, 유효하지 않은 첫 문자의 주소를 `*endptr`에 저장하는 것을 지원하지 않습니다. `endptr`은 NULL로 설정해도 안전합니다.

    이 함수는 성공하면 파싱된 타임스탬프를 반환합니다. 오류가 발생하면 `PGTYPESInvalidTimestamp`를 반환하고 `errno`를 `PGTYPES_TS_BAD_TIMESTAMP`로 설정합니다. 이 값에 대한 중요한 참고 사항은 [`PGTYPESInvalidTimestamp`](#PGTYPESINVALIDTIMESTAMP)를 참고하세요.

    일반적으로 입력 문자열에는 허용되는 날짜 지정, 공백 문자, 허용되는 시간 지정을 어떤 조합으로든 담을 수 있습니다. 시간대는 ECPG에서 지원되지 않는다는 점에 유의하세요. ECPG는 시간대를 파싱할 수는 있지만, 예를 들어 PostgreSQL 서버가 하는 것 같은 계산은 적용하지 않습니다. 시간대 지정자는 조용히 버려집니다.

    [표 34.5](#ECPG-PGTYPESTIMESTAMP-FROM-ASC-EXAMPLE-TABLE)에는 입력 문자열의 몇 가지 예가 있습니다.

    <a id="ECPG-PGTYPESTIMESTAMP-FROM-ASC-EXAMPLE-TABLE"></a>**표 34.5. `PGTYPEStimestamp_from_asc`의 유효한 입력 형식**

    | 입력 | 결과 |
    | --- | --- |
    | `1999-01-08 04:05:06` | `1999-01-08 04:05:06` |
    | `January 8 04:05:06 1999 PST` | `1999-01-08 04:05:06` |
    | `1999-Jan-08 04:05:06.789-8` | `1999-01-08 04:05:06.789 (time zone specifier ignored)` |
    | `J2451187 04:05-08:00` | `1999-01-08 04:05:00 (time zone specifier ignored)` |

<a id="PGTYPESTIMESTAMPTOASC"></a>`PGTYPEStimestamp_to_asc`
:   날짜를 C char\* 문자열로 변환합니다.

    ```text
    char *PGTYPEStimestamp_to_asc(timestamp tstamp);
    ```

    이 함수는 타임스탬프 `tstamp`를 유일한 인수로 받아, 타임스탬프의 텍스트 표현이 들어 있는 할당된 문자열을 반환합니다. 결과는 `PGTYPESchar_free()`로 해제해야 합니다.

<a id="PGTYPESTIMESTAMPCURRENT"></a>`PGTYPEStimestamp_current`
:   현재 타임스탬프를 가져옵니다.

    ```text
    void PGTYPEStimestamp_current(timestamp *ts);
    ```

    이 함수는 현재 타임스탬프를 가져와 `ts`가 가리키는 timestamp 변수에 저장합니다.

<a id="PGTYPESTIMESTAMPFMTASC"></a>`PGTYPEStimestamp_fmt_asc`
:   형식 마스크를 사용하여 timestamp 변수를 C char\*로 변환합니다.

    ```text
    int PGTYPEStimestamp_fmt_asc(timestamp *ts, char *output, int str_len, char *fmtstr);
    ```

    이 함수는 첫 번째 인수로 변환할 타임스탬프에 대한 포인터(`ts`)를 받고, 출력 버퍼에 대한 포인터(`output`), 출력 버퍼에 할당된 최대 길이(`str_len`), 변환에 사용할 형식 마스크(`fmtstr`)를 받습니다.

    성공하면 함수는 0을 반환하고, 오류가 발생하면 음수 값을 반환합니다.

    형식 마스크에는 다음 형식 지정자를 사용할 수 있습니다. 형식 지정자는 libc의 `strftime` 함수에서 사용되는 것과 같습니다. 형식 지정자가 아닌 것은 출력 버퍼에 그대로 복사됩니다.

    -   `%A` - 전체 요일 이름의 해당 국가 표현으로 대체됩니다.

    -   `%a` - 약어 요일 이름의 해당 국가 표현으로 대체됩니다.

    -   `%B` - 전체 월 이름의 해당 국가 표현으로 대체됩니다.

    -   `%b` - 약어 월 이름의 해당 국가 표현으로 대체됩니다.

    -   `%C` - 10진수로 된 (연도 / 100)으로 대체됩니다. 한 자리 숫자 앞에는 0이 붙습니다.

    -   `%c` - 시간과 날짜의 해당 국가 표현으로 대체됩니다.

    -   `%D` - `%m/%d/%y`와 같습니다.

    -   `%d` - 10진수로 된 월의 일(01–31)로 대체됩니다.

    -   `%E* %O*` - POSIX 로캘 확장입니다. `%Ec %EC %Ex %EX %Ey %EY %Od %Oe %OH %OI %Om %OM %OS %Ou %OU %OV %Ow %OW %Oy` 시퀀스는 대체 표현을 제공하기 위한 것입니다.

        추가로 대체 월 이름(일을 언급하지 않고 단독으로 사용)을 나타내는 `%OB`가 구현되어 있습니다.

    -   `%e` - 10진수로 된 월의 일(1–31)로 대체됩니다. 한 자리 숫자 앞에는 공백이 붙습니다.

    -   `%F` - `%Y-%m-%d`와 같습니다.

    -   `%G` - 세기를 포함한 10진수 연도로 대체됩니다. 이 연도는 (월요일을 한 주의 첫날로 할 때) 그 주의 더 많은 부분이 속한 연도입니다.

    -   `%g` - `%G`와 같은 연도로 대체되지만, 세기를 제외한 10진수(00–99)입니다.

    -   `%H` - 10진수로 된 시(24시간제, 00–23)로 대체됩니다.

    -   `%h` - `%b`와 같습니다.

    -   `%I` - 10진수로 된 시(12시간제, 01–12)로 대체됩니다.

    -   `%j` - 10진수로 된 연중 일수(001–366)로 대체됩니다.

    -   `%k` - 10진수로 된 시(24시간제, 0–23)로 대체됩니다. 한 자리 숫자 앞에는 공백이 붙습니다.

    -   `%l` - 10진수로 된 시(12시간제, 1–12)로 대체됩니다. 한 자리 숫자 앞에는 공백이 붙습니다.

    -   `%M` - 10진수로 된 분(00–59)으로 대체됩니다.

    -   `%m` - 10진수로 된 월(01–12)로 대체됩니다.

    -   `%n` - 개행으로 대체됩니다.

    -   `%O*` - `%E*`와 같습니다.

    -   `%p` - 경우에 따라 "오전(ante meridiem)" 또는 "오후(post meridiem)"의 해당 국가 표현으로 대체됩니다.

    -   `%R` - `%H:%M`과 같습니다.

    -   `%r` - `%I:%M:%S %p`와 같습니다.

    -   `%S` - 10진수로 된 초(00–60)로 대체됩니다.

    -   `%s` - UTC 기준 에포크 이후의 초 수로 대체됩니다.

    -   `%T` - `%H:%M:%S`와 같습니다

    -   `%t` - 탭으로 대체됩니다.

    -   `%U` - 10진수로 된 연중 주 번호(일요일이 한 주의 첫날, 00–53)로 대체됩니다.

    -   `%u` - 10진수로 된 요일(월요일이 한 주의 첫날, 1–7)로 대체됩니다.

    -   `%V` - 10진수로 된 연중 주 번호(월요일이 한 주의 첫날, 01–53)로 대체됩니다. 1월 1일이 들어 있는 주에 새해의 날이 4일 이상 있으면 그 주가 1주입니다. 그렇지 않으면 그 주는 전년도의 마지막 주이고, 다음 주가 1주입니다.

    -   `%v` - `%e-%b-%Y`와 같습니다.

    -   `%W` - 10진수로 된 연중 주 번호(월요일이 한 주의 첫날, 00–53)로 대체됩니다.

    -   `%w` - 10진수로 된 요일(일요일이 한 주의 첫날, 0–6)로 대체됩니다.

    -   `%X` - 시간의 해당 국가 표현으로 대체됩니다.

    -   `%x` - 날짜의 해당 국가 표현으로 대체됩니다.

    -   `%Y` - 세기를 포함한 10진수 연도로 대체됩니다.

    -   `%y` - 세기를 제외한 10진수 연도(00–99)로 대체됩니다.

    -   `%Z` - 시간대 이름으로 대체됩니다.

    -   `%z` - UTC로부터의 시간대 오프셋으로 대체됩니다. 앞의 더하기 기호는 UTC의 동쪽, 빼기 기호는 UTC의 서쪽을 나타내며, 시와 분이 각각 두 자리로 구분자 없이 이어집니다([RFC 822](https://datatracker.ietf.org/doc/html/rfc822) 날짜 헤더의 일반적인 형태).

    -   `%+` - 날짜와 시간의 해당 국가 표현으로 대체됩니다.

    -   `%-*` - GNU libc 확장입니다. 숫자 출력을 수행할 때 패딩을 하지 않습니다.

    -   $\_\* - GNU libc 확장입니다. 패딩에 공백을 사용하도록 명시적으로 지정합니다.

    -   `%0*` - GNU libc 확장입니다. 패딩에 0을 사용하도록 명시적으로 지정합니다.

    -   `%%` - `%`로 대체됩니다.

<a id="PGTYPESTIMESTAMPSUB"></a>`PGTYPEStimestamp_sub`
:   한 타임스탬프에서 다른 타임스탬프를 빼고 결과를 interval 타입의 변수에 저장합니다.

    ```text
    int PGTYPEStimestamp_sub(timestamp *ts1, timestamp *ts2, interval *iv);
    ```

    이 함수는 `ts1`이 가리키는 timestamp 변수에서 `ts2`가 가리키는 timestamp 변수를 빼고, 결과를 `iv`가 가리키는 interval 변수에 저장합니다.

    성공하면 함수는 0을 반환하고, 오류가 발생하면 음수 값을 반환합니다.

<a id="PGTYPESTIMESTAMPDEFMTASC"></a>`PGTYPEStimestamp_defmt_asc`
:   형식 마스크를 사용하여 텍스트 표현에서 timestamp 값을 파싱합니다.

    ```text
    int PGTYPEStimestamp_defmt_asc(char *str, char *fmt, timestamp *d);
    ```

    이 함수는 변수 `str`로 타임스탬프의 텍스트 표현을 받고, 변수 `fmt`로 사용할 형식 마스크를 받습니다. 결과는 `d`가 가리키는 변수에 저장됩니다.

    형식 마스크 `fmt`가 NULL이면 함수는 기본 형식 마스크인 `%Y-%m-%d %H:%M:%S`를 사용합니다.

    이것은 [`PGTYPEStimestamp_fmt_asc`](#PGTYPESTIMESTAMPFMTASC)의 역함수입니다. 가능한 형식 마스크 항목을 알아보려면 그쪽 문서를 참고하세요.

<a id="PGTYPESTIMESTAMPADDINTERVAL"></a>`PGTYPEStimestamp_add_interval`
:   timestamp 변수에 interval 변수를 더합니다.

    ```text
    int PGTYPEStimestamp_add_interval(timestamp *tin, interval *span, timestamp *tout);
    ```

    이 함수는 timestamp 변수에 대한 포인터 `tin`과 interval 변수에 대한 포인터 `span`을 받습니다. 타임스탬프에 간격을 더하고, 그 결과 타임스탬프를 `tout`이 가리키는 변수에 저장합니다.

    성공하면 함수는 0을 반환하고, 오류가 발생하면 음수 값을 반환합니다.

<a id="PGTYPESTIMESTAMPSUBINTERVAL"></a>`PGTYPEStimestamp_sub_interval`
:   timestamp 변수에서 interval 변수를 뺍니다.

    ```text
    int PGTYPEStimestamp_sub_interval(timestamp *tin, interval *span, timestamp *tout);
    ```

    이 함수는 `tin`이 가리키는 timestamp 변수에서 `span`이 가리키는 interval 변수를 빼고, 결과를 `tout`이 가리키는 변수에 저장합니다.

    성공하면 함수는 0을 반환하고, 오류가 발생하면 음수 값을 반환합니다.

## 34.6.5. interval 타입 {#ECPG-PGTYPES-INTERVAL}

C의 interval 타입을 사용하면 프로그램에서 SQL 타입 interval의 데이터를 다룰 수 있습니다. PostgreSQL 서버의 상응하는 타입은 [8.5절](datatype-datetime.md)을 참고하세요.

다음 함수를 사용하여 interval 타입을 다룰 수 있습니다.

<a id="PGTYPESINTERVALNEW"></a>`PGTYPESinterval_new`
:   새로 할당된 interval 변수에 대한 포인터를 반환합니다.

    ```text
    interval *PGTYPESinterval_new(void);
    ```

<a id="PGTYPESINTERVALFREE"></a>`PGTYPESinterval_free`
:   이전에 할당된 interval 변수의 메모리를 해제합니다.

    ```text
    void PGTYPESinterval_free(interval *intvl);
    ```

<a id="PGTYPESINTERVALFROMASC"></a>`PGTYPESinterval_from_asc`
:   텍스트 표현에서 간격을 파싱합니다.

    ```text
    interval *PGTYPESinterval_from_asc(char *str, char **endptr);
    ```

    이 함수는 입력 문자열 `str`을 파싱하여 할당된 interval 변수에 대한 포인터를 반환합니다. 현재 ECPG는 항상 문자열 전체를 파싱하므로, 유효하지 않은 첫 문자의 주소를 `*endptr`에 저장하는 것을 지원하지 않습니다. `endptr`은 NULL로 설정해도 안전합니다.

<a id="PGTYPESINTERVALTOASC"></a>`PGTYPESinterval_to_asc`
:   interval 타입의 변수를 텍스트 표현으로 변환합니다.

    ```text
    char *PGTYPESinterval_to_asc(interval *span);
    ```

    이 함수는 `span`이 가리키는 interval 변수를 C char\*로 변환합니다. 출력은 `@ 1 day 12 hours 59 mins 10 secs`와 같은 모습입니다. 결과는 `PGTYPESchar_free()`로 해제해야 합니다.

<a id="PGTYPESINTERVALCOPY"></a>`PGTYPESinterval_copy`
:   interval 타입의 변수를 복사합니다.

    ```text
    int PGTYPESinterval_copy(interval *intvlsrc, interval *intvldest);
    ```

    이 함수는 `intvlsrc`가 가리키는 interval 변수를 `intvldest`가 가리키는 변수로 복사합니다. 대상 변수의 메모리는 미리 할당해야 한다는 점에 유의하세요.

## 34.6.6. decimal 타입 {#ECPG-PGTYPES-DECIMAL}

decimal 타입은 numeric 타입과 비슷합니다. 하지만 최대 정밀도가 유효 숫자 30자리로 제한됩니다. 힙에만 생성할 수 있는 numeric 타입과 달리, decimal 타입은 스택에 생성할 수도 있고 (`PGTYPESdecimal_new` 함수와 `PGTYPESdecimal_free` 함수를 사용하여) 힙에 생성할 수도 있습니다. [34.15절](ecpg-informix-compat.md)에서 설명하는 Informix 호환 모드에는 decimal 타입을 다루는 다른 함수가 많이 있습니다.

다음 함수는 decimal 타입을 다루는 데 사용할 수 있으며, `libcompat` 라이브러리에만 들어 있는 것이 아닙니다.

<a id="ECPG-PGTYPES-DECIMAL-NEW"></a>`PGTYPESdecimal_new`
:   새로 할당된 decimal 변수에 대한 포인터를 요청합니다.

    ```text
    decimal *PGTYPESdecimal_new(void);
    ```

<a id="ECPG-PGTYPES-DECIMAL-FREE"></a>`PGTYPESdecimal_free`
:   decimal 타입을 해제하고 그 메모리를 모두 반환합니다.

    ```text
    void PGTYPESdecimal_free(decimal *var);
    ```

## 34.6.7. pgtypeslib의 errno 값 {#ECPG-PGTYPES-ERRNO}

<a id="ECPG-PGTYPES-ERRNO-PGTYPES-NUM-BAD-NUMERIC"></a>`PGTYPES_NUM_BAD_NUMERIC`
:   인수에는 numeric 변수가 들어 있어야(또는 인수가 numeric 변수를 가리켜야) 하지만, 실제로는 그 메모리 내 표현이 유효하지 않았습니다.

<a id="ECPG-PGTYPES-ERRNO-PGTYPES-NUM-OVERFLOW"></a>`PGTYPES_NUM_OVERFLOW`
:   오버플로가 발생했습니다. numeric 타입은 거의 임의의 정밀도를 다룰 수 있으므로, numeric 변수를 다른 타입으로 변환하면 오버플로가 발생할 수 있습니다.

<a id="ECPG-PGTYPES-ERRNO-PGTYPES-NUM-UNDERFLOW"></a>`PGTYPES_NUM_UNDERFLOW`
:   언더플로가 발생했습니다. numeric 타입은 거의 임의의 정밀도를 다룰 수 있으므로, numeric 변수를 다른 타입으로 변환하면 언더플로가 발생할 수 있습니다.

<a id="ECPG-PGTYPES-ERRNO-PGTYPES-NUM-DIVIDE-ZERO"></a>`PGTYPES_NUM_DIVIDE_ZERO`
:   0으로 나누기가 시도되었습니다.

<a id="ECPG-PGTYPES-ERRNO-PGTYPES-DATE-BAD-DATE"></a>`PGTYPES_DATE_BAD_DATE`
:   유효하지 않은 날짜 문자열이 `PGTYPESdate_from_asc` 함수에 전달되었습니다.

<a id="ECPG-PGTYPES-ERRNO-PGTYPES-DATE-ERR-EARGS"></a>`PGTYPES_DATE_ERR_EARGS`
:   유효하지 않은 인수가 `PGTYPESdate_defmt_asc` 함수에 전달되었습니다.

<a id="ECPG-PGTYPES-ERRNO-PGTYPES-DATE-ERR-ENOSHORTDATE"></a>`PGTYPES_DATE_ERR_ENOSHORTDATE`
:   `PGTYPESdate_defmt_asc` 함수가 입력 문자열에서 유효하지 않은 토큰을 발견했습니다.

<a id="ECPG-PGTYPES-ERRNO-PGTYPES-INTVL-BAD-INTERVAL"></a>`PGTYPES_INTVL_BAD_INTERVAL`
:   유효하지 않은 간격 문자열이 `PGTYPESinterval_from_asc` 함수에 전달되었거나, 유효하지 않은 간격 값이 `PGTYPESinterval_to_asc` 함수에 전달되었습니다.

<a id="ECPG-PGTYPES-ERRNO-PGTYPES-DATE-ERR-ENOTDMY"></a>`PGTYPES_DATE_ERR_ENOTDMY`
:   `PGTYPESdate_defmt_asc` 함수에서 일/월/연도 할당이 일치하지 않았습니다.

<a id="ECPG-PGTYPES-ERRNO-PGTYPES-DATE-BAD-DAY"></a>`PGTYPES_DATE_BAD_DAY`
:   `PGTYPESdate_defmt_asc` 함수가 유효하지 않은 일 값을 발견했습니다.

<a id="ECPG-PGTYPES-ERRNO-PGTYPES-DATE-BAD-MONTH"></a>`PGTYPES_DATE_BAD_MONTH`
:   `PGTYPESdate_defmt_asc` 함수가 유효하지 않은 월 값을 발견했습니다.

<a id="ECPG-PGTYPES-ERRNO-PGTYPES-TS-BAD-TIMESTAMP"></a>`PGTYPES_TS_BAD_TIMESTAMP`
:   유효하지 않은 타임스탬프 문자열이 `PGTYPEStimestamp_from_asc` 함수에 전달되었거나, 유효하지 않은 타임스탬프 값이 `PGTYPEStimestamp_to_asc` 함수에 전달되었습니다.

<a id="ECPG-PGTYPES-ERRNO-PGTYPES-TS-ERR-EINFTIME"></a>`PGTYPES_TS_ERR_EINFTIME`
:   무한 타임스탬프 값을 처리할 수 없는 컨텍스트에서 그러한 값을 만났습니다.

## 34.6.8. pgtypeslib의 특수 상수 {#ECPG-PGTYPES-CONSTANTS}

<a id="PGTYPESINVALIDTIMESTAMP"></a>`PGTYPESInvalidTimestamp`
:   유효하지 않은 타임스탬프를 나타내는 timestamp 타입의 값입니다. 파싱 오류가 발생하면 `PGTYPEStimestamp_from_asc` 함수가 이 값을 반환합니다. `timestamp` 데이터 타입의 내부 표현 때문에 `PGTYPESInvalidTimestamp`는 동시에 유효한 타임스탬프이기도 하다는 점에 유의하세요. 이 값은 `1899-12-31 23:59:59`로 설정되어 있습니다. 오류를 감지하려면 `PGTYPEStimestamp_from_asc`를 호출할 때마다 애플리케이션이 `PGTYPESInvalidTimestamp`뿐 아니라 `errno != 0`도 검사하게 해야 합니다.
