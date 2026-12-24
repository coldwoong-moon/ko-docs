<!-- 원문: https://numpy.org/doc/stable/reference/c-api/datetimes.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Datetime API

NumPy는 내부적으로 int64 카운터와 단위 메타데이터 구조체를 사용하여 날짜를 표현합니다. 시간 차이도 비슷하게 int64와 단위 메타데이터 구조체를 사용하여 표현합니다. 아래에서 설명하는 함수를 사용하면 C에서 ISO 8601 날짜 문자열, NumPy datetime, Python datetime 객체 사이를 쉽게 변환할 수 있습니다.

## 데이터 타입

[`npy_int64`](dtype.md#c.npy_int64 "npy_int64")의 typedef인 [`npy_datetime`](dtype.md#c.npy_datetime "npy_datetime")과 [`npy_timedelta`](dtype.md#c.npy_timedelta "npy_timedelta") 외에도, NumPy는 시간 단위 메타데이터와 datetime의 “분해된(exploded)” 뷰를 나타내는 두 구조체를 추가로 정의합니다.

**type PyArray_DatetimeMetaData**
  datetime 단위 메타데이터를 나타냅니다.

  ```c
  typedef struct {
      NPY_DATETIMEUNIT base;
      int num;
  } PyArray_DatetimeMetaData;
  ```

  **[NPY_DATETIMEUNIT](#c.NPY_DATETIMEUNIT "NPY_DATETIMEUNIT") base**
    datetime의 단위입니다.

  **int num**
    단위의 배수입니다.

**type npy_datetimestruct**
  datetime 값의 “분해된” 뷰입니다.

  ```c
  typedef struct {
      npy_int64 year;
      npy_int32 month, day, hour, min, sec, us, ps, as;
  } npy_datetimestruct;
  ```

**enum NPY_DATETIMEUNIT**
  NumPy가 지원하는 시간 단위입니다. 열거형 변형 이름의 “FR”은 빈도(frequency)의 줄임말입니다.

  **enumerator NPY_FR_ERROR**
    오류이거나 결정되지 않은 단위입니다.

  **enumerator NPY_FR_Y**
    년

  **enumerator NPY_FR_M**
    월

  **enumerator NPY_FR_W**
    주

  **enumerator NPY_FR_D**
    일

  **enumerator NPY_FR_h**
    시간

  **enumerator NPY_FR_m**
    분

  **enumerator NPY_FR_s**
    초

  **enumerator NPY_FR_ms**
    밀리초

  **enumerator NPY_FR_us**
    마이크로초

  **enumerator NPY_FR_ns**
    나노초

  **enumerator NPY_FR_ps**
    피코초

  **enumerator NPY_FR_fs**
    펨토초

  **enumerator NPY_FR_as**
    아토초

  **enumerator NPY_FR_GENERIC**
    묶이지 않은 단위이며, 무엇으로든 변환할 수 있습니다.

## 변환 함수

**int NpyDatetime_ConvertDatetimeStructToDatetime64([PyArray_DatetimeMetaData](#c.PyArray_DatetimeMetaData "PyArray_DatetimeMetaData") *meta, const [npy_datetimestruct](#c.npy_datetimestruct "npy_datetimestruct") *dts, [npy_datetime](dtype.md#c.npy_datetime "npy_datetime") *out)**
  datetimestruct의 datetime을 단위 메타데이터로 지정된 단위의 datetime으로 변환합니다. 날짜는 유효하다고 가정합니다.

  메타데이터 구조체의 `num` 멤버가 크면 이 함수에서 정수 오버플로가 발생할 수 있습니다.

  성공하면 0을, 실패하면 -1을 반환합니다.

**int NpyDatetime_ConvertDatetime64ToDatetimeStruct([PyArray_DatetimeMetaData](#c.PyArray_DatetimeMetaData "PyArray_DatetimeMetaData") *meta, [npy_datetime](dtype.md#c.npy_datetime "npy_datetime") dt, [npy_datetimestruct](#c.npy_datetimestruct "npy_datetimestruct") *out)**
  단위 메타데이터로 지정된 단위의 datetime을 분해된 datetime 구조체로 변환합니다.

  성공하면 0을, 실패하면 -1을 반환합니다.

**int NpyDatetime_ConvertPyDateTimeToDatetimeStruct(PyObject *obj, [npy_datetimestruct](#c.npy_datetimestruct "npy_datetimestruct") *out, [NPY_DATETIMEUNIT](#c.NPY_DATETIMEUNIT "NPY_DATETIMEUNIT") *out_bestunit, int apply_tzinfo)**
  Python `datetime.datetime` 또는 `datetime.date` 객체인지 검사하고 NumPy `npy_datetimestruct`로 변환합니다.

  `out_bestunit`은 객체가 `datetime.date` 객체인지 `datetime.datetime` 객체인지에 따라 권장 단위를 제공합니다.

  `apply_tzinfo`가 1이면 이 함수는 tzinfo를 사용하여 UTC 시간으로 변환하고, 그렇지 않으면 현지 시간이 담긴 구조체를 반환합니다.

  오류이면 -1을, 성공하면 0을 반환하고, obj에 필요한 date 또는 datetime 어트리뷰트가 없으면 (오류를 설정하지 않고) 1을 반환합니다.

**int NpyDatetime_ParseISO8601Datetime(char const *str, Py_ssize_t len, [NPY_DATETIMEUNIT](#c.NPY_DATETIMEUNIT "NPY_DATETIMEUNIT") unit, [NPY_CASTING](array.md#c.NPY_CASTING "NPY_CASTING") casting, [npy_datetimestruct](#c.npy_datetimestruct "npy_datetimestruct") *out, [NPY_DATETIMEUNIT](#c.NPY_DATETIMEUNIT "NPY_DATETIMEUNIT") *out_bestunit, [npy_bool](dtype.md#c.npy_bool "npy_bool") *out_special)**
  (거의) 표준적인 ISO 8601 날짜 문자열을 구문 분석합니다. 차이점은 다음과 같습니다.

  - 날짜 “20100312”는 “2010-03-12”와 동등한 것이 아니라 20100312년으로 해석됩니다. 날짜의 ‘-‘는 생략할 수 없습니다.
  - 초에만 소수점을 쓸 수 있으며, 소수점 뒤에는 최대 18자리(최대 아토초 정밀도)까지 올 수 있습니다.
  - 날짜와 시간을 구분하는 데 ISO 8601에서처럼 ‘T’를 쓰거나 ‘ ‘를 쓸 수 있습니다. 둘은 동등하게 처리됩니다.
  - “YYYY-DDD”나 “YYYY-Www” 형식은 (아직) 처리하지 않습니다.
  - 윤초(이 경우 초 값이 60)는 처리하지 않습니다.
  - 24:00:00을 다음 날 자정(00:00:00)과 같은 뜻으로 처리하지 않습니다.
  - 특수 값 “NaT”(not a time), “Today”(현지 시간 기준 오늘 날짜), “Now”(UTC 기준 현재 시각)를 받아들입니다.

  `str`은 NULL로 끝나는 문자열이어야 하고, `len`은 그 길이여야 합니다.

  `unit`에는 단위를 모르면 -1이, 알면 사용할 단위가 들어 있어야 합니다.

  `casting`은 문자열에서 감지한 단위를 ‘unit’ 매개변수로 캐스팅하는 것을 어떻게 허용할지 제어합니다.

  `out`은 구문 분석된 날짜 시간으로 채워집니다.

  `out_bestunit`은 문자열이 제공하는 해상도에 따라 권장 단위를 제공하며, NaT이면 -1입니다.

  `out_special`은 구문 분석된 시간이 ‘today’, ‘now’, 빈 문자열, ‘NaT’ 중 하나이면 1로 설정됩니다. 권장 단위는 ‘today’의 경우 ‘D’, ‘now’의 경우 ‘s’, ‘NaT’의 경우 ‘Y’입니다.

  성공하면 0을, 실패하면 -1을 반환합니다.

**int NpyDatetime_GetDatetimeISO8601StrLen(int local, [NPY_DATETIMEUNIT](#c.NPY_DATETIMEUNIT "NPY_DATETIMEUNIT") base)**
  주어진 현지 시간 및 단위 설정으로 datetime 객체를 문자열로 변환할 때 사용할 문자열 길이를 반환합니다. `NpyDatetime_MakeISO8601Datetime`에 제공할 문자열을 만들 때 사용하세요.

**int NpyDatetime_MakeISO8601Datetime([npy_datetimestruct](#c.npy_datetimestruct "npy_datetimestruct") *dts, char *outstr, [npy_intp](dtype.md#c.npy_intp "npy_intp") outlen, int local, int utc, [NPY_DATETIMEUNIT](#c.NPY_DATETIMEUNIT "NPY_DATETIMEUNIT") base, int tzoffset, [NPY_CASTING](array.md#c.NPY_CASTING "NPY_CASTING") casting)**
  `npy_datetimestruct`를 NULL로 끝나는 (거의) ISO 8601 문자열로 변환합니다. 문자열이 공간에 정확히 들어맞으면 NULL 종결자를 생략하고 성공을 반환합니다.

  ISO 8601과 다른 점은 ‘NaT’ 문자열이 있다는 것과, 연도 자릿수가 엄격히 4가 아니라 4 이상이라는 것입니다.

  `local`이 0이 아니면 +-#### 시간대 오프셋이 붙은 현지 시간 문자열을 만듭니다. `local`이 0이고 `utc`가 0이 아니면 UTC를 나타내는 ‘Z’로 끝나는 문자열을 만듭니다. 기본적으로 시간대 정보는 붙지 않습니다.

  `base`는 출력을 그 단위로 제한합니다. `base`를 -1로 설정하면 그 뒤의 모든 값이 0이 되는 base를 자동으로 감지합니다.

  `tzoffset`은 `local`이 활성화되어 있고 `tzoffset`이 -1이 아닌 값으로 설정된 경우에 사용됩니다. 이는 사용할 현지 시간대를 수동으로 재정의하는 값이며, 분 단위의 오프셋입니다.

  `casting`은 데이터를 더 거친 단위로 잘라 데이터가 손실되는 것을 허용할지 제어합니다. 이는 `local`과 약간 상호작용합니다. 날짜 단위 문자열을 현지 시간으로 만들려면 캐스팅이 unsafe여야 합니다.

  성공하면 0을, 실패하면(예를 들어 출력 문자열이 너무 짧은 경우) -1을 반환합니다.
