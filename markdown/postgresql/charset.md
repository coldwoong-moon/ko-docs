<!-- 원문: https://www.postgresql.org/docs/19/charset.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 23장. 지역화 {#CHARSET}

이 장에서는 관리자의 관점에서 사용할 수 있는 지역화 기능을 설명합니다. PostgreSQL은 두 가지 지역화 기능을 지원합니다.

-   운영 체제의 로캘 기능을 사용하여 로캘별 콜레이션 순서, 숫자 서식, 번역된 메시지 및 기타 측면을 제공합니다. 이는 [23.1절](locale.md)과 [23.2절](collation.md)에서 다룹니다.

-   모든 종류의 언어로 된 텍스트를 저장할 수 있도록 여러 문자 집합을 제공하고, 클라이언트와 서버 사이의 문자 집합 변환을 제공합니다. 이는 [23.3절](multibyte.md)에서 다룹니다.

**목차**

-   [23.1. 로캘 지원](locale.md)
    -   [23.1.1. 개요](locale.md#LOCALE-OVERVIEW)
    -   [23.1.2. 동작](locale.md#LOCALE-BEHAVIOR)
    -   [23.1.3. 로캘 선택하기](locale.md#LOCALE-SELECTING-LOCALES)
    -   [23.1.4. 로캘 공급자](locale.md#LOCALE-PROVIDERS)
    -   [23.1.5. ICU 로캘](locale.md#ICU-LOCALES)
    -   [23.1.6. 문제](locale.md#LOCALE-PROBLEMS)
-   [23.2. 콜레이션 지원](collation.md)
    -   [23.2.1. 개념](collation.md#COLLATION-CONCEPTS)
    -   [23.2.2. 콜레이션 관리하기](collation.md#COLLATION-MANAGING)
    -   [23.2.3. ICU 사용자 정의 콜레이션](collation.md#ICU-CUSTOM-COLLATIONS)
-   [23.3. 문자 집합 지원](multibyte.md)
    -   [23.3.1. 지원되는 문자 집합](multibyte.md#MULTIBYTE-CHARSET-SUPPORTED)
    -   [23.3.2. 문자 집합 설정하기](multibyte.md#MULTIBYTE-SETTING)
    -   [23.3.3. 서버와 클라이언트 사이의 자동 문자 집합 변환](multibyte.md#MULTIBYTE-AUTOMATIC-CONVERSION)
    -   [23.3.4. 사용할 수 있는 문자 집합 변환](multibyte.md#MULTIBYTE-CONVERSIONS-SUPPORTED)
    -   [23.3.5. 더 읽을거리](multibyte.md#MULTIBYTE-FURTHER-READING)
