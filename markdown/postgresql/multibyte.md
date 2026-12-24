<!-- 원문: https://www.postgresql.org/docs/19/multibyte.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 23.3. 문자 집합 지원 {#MULTIBYTE}

PostgreSQL의 문자 집합 지원을 사용하면 ISO 8859 계열 같은 단일 바이트 문자 집합과 EUC(Extended Unix Code), UTF-8 같은 멀티바이트 문자 집합을 포함한 다양한 문자 집합(인코딩이라고도 함)으로 텍스트를 저장할 수 있습니다. 지원되는 모든 문자 집합은 클라이언트가 투명하게 사용할 수 있지만, 몇 가지는 서버 안에서 (즉, 서버 측 인코딩으로) 사용할 수 없습니다. 기본 문자 집합은 `initdb`를 사용하여 PostgreSQL 데이터베이스 클러스터를 초기화할 때 선택합니다. 데이터베이스를 생성할 때 재정의할 수 있으므로, 문자 집합이 서로 다른 여러 데이터베이스를 둘 수 있습니다.

하지만 중요한 제한은 각 데이터베이스의 문자 집합이 데이터베이스의 `LC_CTYPE`(문자 분류) 및 `LC_COLLATE`(문자열 정렬 순서) 로캘 설정과 호환되어야 한다는 것입니다. `C`나 `POSIX` 로캘에는 모든 문자 집합이 허용되지만, libc가 제공하는 다른 로캘에는 올바르게 작동하는 문자 집합이 하나뿐입니다. (단, Windows에서는 UTF-8 인코딩을 어떤 로캘과도 함께 사용할 수 있습니다.) ICU 지원이 구성되어 있으면 ICU가 제공하는 로캘을 전부는 아니지만 대부분의 서버 측 인코딩과 함께 사용할 수 있습니다.

## 23.3.1. 지원되는 문자 집합 {#MULTIBYTE-CHARSET-SUPPORTED}

[표 23.3](#CHARSET-TABLE)은 PostgreSQL에서 사용할 수 있는 문자 집합을 보여 줍니다.

<a id="CHARSET-TABLE"></a>**표 23.3. PostgreSQL 문자 집합**

| 이름 | 설명 | 언어 | 서버? | ICU? | 바이트/​문자 | 별칭 |
| --- | --- | --- | --- | --- | --- | --- |
| `BIG5` | Big Five | 중국어 번체 | 아니요 | 아니요 | 1–2 | `WIN950`, `Windows950` |
| `EUC_CN` | Extended UNIX Code-CN | 중국어 간체 | 예 | 예 | 1–3 |  |
| `EUC_JP` | Extended UNIX Code-JP | 일본어 | 예 | 예 | 1–3 |  |
| `EUC_JIS_2004` | Extended UNIX Code-JP, JIS X 0213 | 일본어 | 예 | 아니요 | 1–3 |  |
| `EUC_KR` | Extended UNIX Code-KR | 한국어 | 예 | 예 | 1–3 |  |
| `EUC_TW` | Extended UNIX Code-TW | 중국어 번체, 대만어 | 예 | 예 | 1–4 |  |
| `GB18030` | 국가 표준, 2022년판 | 중국어 | 아니요 | 아니요 | 1–4 |  |
| `GBK` | 확장 국가 표준 | 중국어 간체 | 아니요 | 아니요 | 1–2 | `WIN936`, `Windows936` |
| `ISO_8859_5` | ISO 8859-5, ECMA 113 | 라틴/키릴 | 예 | 예 | 1 |  |
| `ISO_8859_6` | ISO 8859-6, ECMA 114 | 라틴/아랍 | 예 | 예 | 1 |  |
| `ISO_8859_7` | ISO 8859-7, ECMA 118 | 라틴/그리스 | 예 | 예 | 1 |  |
| `ISO_8859_8` | ISO 8859-8, ECMA 121 | 라틴/히브리 | 예 | 예 | 1 |  |
| `JOHAB` | JOHAB | 한국어(한글) | 아니요 | 아니요 | 1–3 |  |
| `KOI8R` | KOI8-R | 키릴(러시아어) | 예 | 예 | 1 | `KOI8` |
| `KOI8U` | KOI8-U | 키릴(우크라이나어) | 예 | 예 | 1 |  |
| `LATIN1` | ISO 8859-1, ECMA 94 | 서유럽어 | 예 | 예 | 1 | `ISO88591` |
| `LATIN2` | ISO 8859-2, ECMA 94 | 중앙유럽어 | 예 | 예 | 1 | `ISO88592` |
| `LATIN3` | ISO 8859-3, ECMA 94 | 남유럽어 | 예 | 예 | 1 | `ISO88593` |
| `LATIN4` | ISO 8859-4, ECMA 94 | 북유럽어 | 예 | 예 | 1 | `ISO88594` |
| `LATIN5` | ISO 8859-9, ECMA 128 | 튀르키예어 | 예 | 예 | 1 | `ISO88599` |
| `LATIN6` | ISO 8859-10, ECMA 144 | 노르딕어 | 예 | 예 | 1 | `ISO885910` |
| `LATIN7` | ISO 8859-13 | 발트어 | 예 | 예 | 1 | `ISO885913` |
| `LATIN8` | ISO 8859-14 | 켈트어 | 예 | 예 | 1 | `ISO885914` |
| `LATIN9` | ISO 8859-15 | 유로 기호와 악센트가 있는 LATIN1 | 예 | 예 | 1 | `ISO885915` |
| `LATIN10` | ISO 8859-16, ASRO SR 14111 | 루마니아어 | 예 | 아니요 | 1 | `ISO885916` |
| `SJIS` | Shift JIS | 일본어 | 아니요 | 아니요 | 1–2 | `Mskanji`, `ShiftJIS`, `WIN932`, `Windows932` |
| `SHIFT_JIS_2004` | Shift JIS, JIS X 0213 | 일본어 | 아니요 | 아니요 | 1–2 |  |
| `SQL_ASCII` | 지정되지 않음(본문 참고) | *모두* | 예 | 아니요 | 1 |  |
| `UHC` | 통합 한글 코드 | 한국어 | 아니요 | 아니요 | 1–2 | `WIN949`, `Windows949` |
| `UTF8` | 유니코드, 8비트 | *모두* | 예 | 예 | 1–4 | `Unicode` |
| `WIN866` | Windows CP866 | 키릴 | 예 | 예 | 1 | `ALT` |
| `WIN874` | Windows CP874 | 태국어 | 예 | 아니요 | 1 |  |
| `WIN1250` | Windows CP1250 | 중앙유럽어 | 예 | 예 | 1 |  |
| `WIN1251` | Windows CP1251 | 키릴 | 예 | 예 | 1 | `WIN` |
| `WIN1252` | Windows CP1252 | 서유럽어 | 예 | 예 | 1 |  |
| `WIN1253` | Windows CP1253 | 그리스어 | 예 | 예 | 1 |  |
| `WIN1254` | Windows CP1254 | 튀르키예어 | 예 | 예 | 1 |  |
| `WIN1255` | Windows CP1255 | 히브리어 | 예 | 예 | 1 |  |
| `WIN1256` | Windows CP1256 | 아랍어 | 예 | 예 | 1 |  |
| `WIN1257` | Windows CP1257 | 발트어 | 예 | 예 | 1 |  |
| `WIN1258` | Windows CP1258 | 베트남어 | 예 | 예 | 1 | `ABC`, `TCVN`, `TCVN5712`, `VSCII` |

모든 클라이언트 API가 나열된 문자 집합을 전부 지원하는 것은 아닙니다. 예를 들어 PostgreSQL JDBC 드라이버는 `LATIN6`, `LATIN8`, `LATIN10`을 지원하지 않습니다.

`SQL_ASCII` 설정은 다른 설정과 상당히 다르게 동작합니다. 서버 문자 집합이 `SQL_ASCII`이면 서버는 바이트 값 0–127을 ASCII 표준에 따라 해석하고, 바이트 값 128–255는 해석되지 않은 문자로 간주합니다. 설정이 `SQL_ASCII`이면 인코딩 변환을 하지 않습니다. 따라서 이 설정은 특정 인코딩을 사용 중이라는 선언이라기보다 인코딩을 알지 못한다는 선언입니다. 대부분의 경우 ASCII가 아닌 데이터를 다룬다면 `SQL_ASCII` 설정을 사용하는 것은 현명하지 않습니다. PostgreSQL이 ASCII가 아닌 문자를 변환하거나 검증하여 도움을 줄 수 없기 때문입니다.

## 23.3.2. 문자 집합 설정하기 {#MULTIBYTE-SETTING}

`initdb`는 PostgreSQL 클러스터의 기본 문자 집합(인코딩)을 정의합니다. 예를 들어 다음은

```text
initdb -E EUC_JP
```

기본 문자 집합을 `EUC_JP`(일본어용 Extended Unix Code)로 설정합니다. 더 긴 옵션 문자열을 선호한다면 `-E` 대신 `--encoding`을 사용할 수 있습니다. `-E`나 `--encoding` 옵션을 지정하지 않으면 `initdb`는 지정한 로캘이나 기본 로캘을 바탕으로 사용할 적절한 인코딩을 결정하려고 시도합니다.

인코딩이 선택한 로캘과 호환된다면, 데이터베이스를 생성할 때 기본값이 아닌 인코딩을 지정할 수 있습니다.

```text
createdb -E EUC_KR -T template0 --lc-collate=ko_KR.euckr --lc-ctype=ko_KR.euckr korean
```

이렇게 하면 문자 집합 `EUC_KR`과 로캘 `ko_KR`을 사용하는 `korean`이라는 데이터베이스가 생성됩니다. 다음 SQL 명령을 사용해도 됩니다.

```sql
CREATE DATABASE korean WITH ENCODING 'EUC_KR' LC_COLLATE='ko_KR.euckr' LC_CTYPE='ko_KR.euckr' TEMPLATE=template0;
```

위의 명령에서는 `template0` 데이터베이스를 복사하도록 지정한다는 점에 주목하세요. 다른 데이터베이스를 복사할 때는 데이터가 손상될 수 있으므로 인코딩과 로캘 설정을 원본 데이터베이스와 다르게 변경할 수 없습니다. 자세한 내용은 [22.3절](manage-ag-templatedbs.md)을 참고하세요.

데이터베이스의 인코딩은 시스템 카탈로그 `pg_database`에 저장됩니다. `psql -l` 옵션이나 `\l` 명령을 사용하여 볼 수 있습니다.

```bash
$ psql -l
                                         List of databases
   Name    |  Owner   | Encoding  |  Collation  |    Ctype    |          Access Privileges
-----------+----------+-----------+-------------+-------------+-------------------------------------
 clocaledb | hlinnaka | SQL_ASCII | C           | C           |
 englishdb | hlinnaka | UTF8      | en_GB.UTF8  | en_GB.UTF8  |
 japanese  | hlinnaka | UTF8      | ja_JP.UTF8  | ja_JP.UTF8  |
 korean    | hlinnaka | EUC_KR    | ko_KR.euckr | ko_KR.euckr |
 postgres  | hlinnaka | UTF8      | fi_FI.UTF8  | fi_FI.UTF8  |
 template0 | hlinnaka | UTF8      | fi_FI.UTF8  | fi_FI.UTF8  | {=c/hlinnaka,hlinnaka=CTc/hlinnaka}
 template1 | hlinnaka | UTF8      | fi_FI.UTF8  | fi_FI.UTF8  | {=c/hlinnaka,hlinnaka=CTc/hlinnaka}
(7 rows)
```

!!! important "Important"

    대부분의 최신 운영 체제에서 PostgreSQL은 `LC_CTYPE` 설정이 어떤 문자 집합을 의미하는지 판단할 수 있으며, 일치하는 데이터베이스 인코딩만 사용하도록 강제합니다. 오래된 시스템에서는 선택한 로캘이 예상하는 인코딩을 사용하는지 직접 확인할 책임이 있습니다. 여기서 실수하면 정렬 같은 로캘 의존 작업이 이상하게 동작할 가능성이 큽니다.

    PostgreSQL은 `LC_CTYPE`이 `C`나 `POSIX`가 아니더라도 슈퍼유저가 `SQL_ASCII` 인코딩으로 데이터베이스를 생성할 수 있게 합니다. 위에서 언급했듯이 `SQL_ASCII`는 데이터베이스에 저장된 데이터가 특정 인코딩을 갖도록 강제하지 않으므로, 이 선택에는 로캘에 의존하는 잘못된 동작의 위험이 있습니다. 이런 설정 조합은 더 이상 권장되지 않으며 언젠가는 완전히 금지될 수 있습니다.

## 23.3.3. 서버와 클라이언트 사이의 자동 문자 집합 변환 {#MULTIBYTE-AUTOMATIC-CONVERSION}

PostgreSQL은 많은 문자 집합 조합에 대해 서버와 클라이언트 사이의 자동 문자 집합 변환을 지원합니다([23.3.4절](#MULTIBYTE-CONVERSIONS-SUPPORTED)에서 어떤 조합인지 보여 줍니다).

자동 문자 집합 변환을 활성화하려면 클라이언트에서 사용하려는 문자 집합(인코딩)을 PostgreSQL에 알려야 합니다. 여러 가지 방법이 있습니다.

-   psql에서 `\encoding` 명령을 사용합니다. `\encoding`을 사용하면 클라이언트 인코딩을 실행 중에 변경할 수 있습니다. 예를 들어 인코딩을 `SJIS`로 변경하려면 다음을 입력합니다.

    ```text
    \encoding SJIS
    ```

-   libpq([32.11절](https://www.postgresql.org/docs/19/libpq-control.html))에는 클라이언트 인코딩을 제어하는 함수가 있습니다.

-   `SET client_encoding TO`를 사용합니다. 다음 SQL 명령으로 클라이언트 인코딩을 설정할 수 있습니다.

    ```sql
    SET CLIENT_ENCODING TO 'value';
    ```

    이 목적으로 표준 SQL 구문 `SET NAMES`를 사용할 수도 있습니다.

    ```sql
    SET NAMES 'value';
    ```

    현재 클라이언트 인코딩을 조회하려면 다음과 같이 합니다.

    ```sql
    SHOW client_encoding;
    ```

    기본 인코딩으로 돌아가려면 다음과 같이 합니다.

    ```sql
    RESET client_encoding;
    ```

-   `PGCLIENTENCODING`을 사용합니다. 클라이언트의 환경에 환경 변수 `PGCLIENTENCODING`이 정의되어 있으면 서버에 연결할 때 그 클라이언트 인코딩이 자동으로 선택됩니다. (이후 위에서 언급한 다른 방법으로 재정의할 수 있습니다.)

-   구성 변수 [client_encoding](runtime-config-client.md#GUC-CLIENT-ENCODING)을 사용합니다. `client_encoding` 변수가 설정되어 있으면 서버에 연결할 때 그 클라이언트 인코딩이 자동으로 선택됩니다. (이후 위에서 언급한 다른 방법으로 재정의할 수 있습니다.)

특정 문자를 변환할 수 없으면 오류가 보고됩니다. 예를 들어 서버에는 `EUC_JP`를, 클라이언트에는 `LATIN1`을 선택했는데 `LATIN1`로 표현할 수 없는 일본어 문자가 반환되는 경우입니다.

클라이언트 문자 집합이 `SQL_ASCII`로 정의되어 있으면 서버의 문자 집합과 관계없이 인코딩 변환이 비활성화됩니다. (하지만 서버의 문자 집합이 `SQL_ASCII`가 아니면 서버는 들어오는 데이터가 그 인코딩에서 유효한지 여전히 검사하므로, 실질적인 효과는 클라이언트 문자 집합이 서버와 같은 것과 같습니다.) 서버의 경우와 마찬가지로, 모든 데이터가 ASCII인 경우가 아니라면 `SQL_ASCII`를 사용하는 것은 현명하지 않습니다.

## 23.3.4. 사용할 수 있는 문자 집합 변환 {#MULTIBYTE-CONVERSIONS-SUPPORTED}

PostgreSQL은 [`pg_conversion`](https://www.postgresql.org/docs/19/catalog-pg-conversion.html) 시스템 카탈로그에 변환 함수가 나열되어 있는 모든 두 문자 집합 사이의 변환을 허용합니다. PostgreSQL에는 미리 정의된 변환이 몇 가지 포함되어 있으며, [표 23.4](#MULTIBYTE-TRANSLATION-TABLE)에 요약되어 있고 [표 23.5](#BUILTIN-CONVERSIONS-TABLE)에 더 자세히 나와 있습니다. SQL 명령 [CREATE CONVERSION](sql-createconversion.md)을 사용하여 새 변환을 생성할 수 있습니다. (자동 클라이언트/서버 변환에 사용하려면 변환이 해당 문자 집합 쌍의 "기본" 변환으로 표시되어 있어야 합니다.)

<a id="MULTIBYTE-TRANSLATION-TABLE"></a>**표 23.4. 내장 클라이언트/서버 문자 집합 변환**

| 서버 문자 집합 | 사용할 수 있는 클라이언트 문자 집합 |
| --- | --- |
| `BIG5` | *서버 인코딩으로 지원되지 않음* |
| `EUC_CN` | *EUC_CN*, `UTF8` |
| `EUC_JP` | *EUC_JP*, `SJIS`, `UTF8` |
| `EUC_JIS_2004` | *EUC_JIS_2004*, `SHIFT_JIS_2004`, `UTF8` |
| `EUC_KR` | *EUC_KR*, `UTF8` |
| `EUC_TW` | *EUC_TW*, `BIG5`, `UTF8` |
| `GB18030` | *서버 인코딩으로 지원되지 않음* |
| `GBK` | *서버 인코딩으로 지원되지 않음* |
| `ISO_8859_5` | *ISO_8859_5*, `KOI8R`, `UTF8`, `WIN866`, `WIN1251` |
| `ISO_8859_6` | *ISO_8859_6*, `UTF8` |
| `ISO_8859_7` | *ISO_8859_7*, `UTF8` |
| `ISO_8859_8` | *ISO_8859_8*, `UTF8` |
| `JOHAB` | *서버 인코딩으로 지원되지 않음* |
| `KOI8R` | *KOI8R*, `ISO_8859_5`, `UTF8`, `WIN866`, `WIN1251` |
| `KOI8U` | *KOI8U*, `UTF8` |
| `LATIN1` | *LATIN1*, `UTF8` |
| `LATIN2` | *LATIN2*, `UTF8`, `WIN1250` |
| `LATIN3` | *LATIN3*, `UTF8` |
| `LATIN4` | *LATIN4*, `UTF8` |
| `LATIN5` | *LATIN5*, `UTF8` |
| `LATIN6` | *LATIN6*, `UTF8` |
| `LATIN7` | *LATIN7*, `UTF8` |
| `LATIN8` | *LATIN8*, `UTF8` |
| `LATIN9` | *LATIN9*, `UTF8` |
| `LATIN10` | *LATIN10*, `UTF8` |
| `SJIS` | *서버 인코딩으로 지원되지 않음* |
| `SHIFT_JIS_2004` | *서버 인코딩으로 지원되지 않음* |
| `SQL_ASCII` | *모두(변환을 수행하지 않음)* |
| `UHC` | *서버 인코딩으로 지원되지 않음* |
| `UTF8` | *지원되는 모든 인코딩* |
| `WIN866` | *WIN866*, `ISO_8859_5`, `KOI8R`, `UTF8`, `WIN1251` |
| `WIN874` | *WIN874*, `UTF8` |
| `WIN1250` | *WIN1250*, `LATIN2`, `UTF8` |
| `WIN1251` | *WIN1251*, `ISO_8859_5`, `KOI8R`, `UTF8`, `WIN866` |
| `WIN1252` | *WIN1252*, `UTF8` |
| `WIN1253` | *WIN1253*, `UTF8` |
| `WIN1254` | *WIN1254*, `UTF8` |
| `WIN1255` | *WIN1255*, `UTF8` |
| `WIN1256` | *WIN1256*, `UTF8` |
| `WIN1257` | *WIN1257*, `UTF8` |
| `WIN1258` | *WIN1258*, `UTF8` |

<a id="BUILTIN-CONVERSIONS-TABLE"></a>**표 23.5. 모든 내장 문자 집합 변환**

| 변환 이름 [^1] | 원본 인코딩 | 대상 인코딩 |
| --- | --- | --- |
| `big5_to_euc_tw` | `BIG5` | `EUC_TW` |
| `big5_to_utf8` | `BIG5` | `UTF8` |
| `euc_cn_to_utf8` | `EUC_CN` | `UTF8` |
| `euc_jp_to_sjis` | `EUC_JP` | `SJIS` |
| `euc_jp_to_utf8` | `EUC_JP` | `UTF8` |
| `euc_kr_to_utf8` | `EUC_KR` | `UTF8` |
| `euc_tw_to_big5` | `EUC_TW` | `BIG5` |
| `euc_tw_to_utf8` | `EUC_TW` | `UTF8` |
| `gb18030_to_utf8` | `GB18030` | `UTF8` |
| `gbk_to_utf8` | `GBK` | `UTF8` |
| `iso_8859_10_to_utf8` | `LATIN6` | `UTF8` |
| `iso_8859_13_to_utf8` | `LATIN7` | `UTF8` |
| `iso_8859_14_to_utf8` | `LATIN8` | `UTF8` |
| `iso_8859_15_to_utf8` | `LATIN9` | `UTF8` |
| `iso_8859_16_to_utf8` | `LATIN10` | `UTF8` |
| `iso_8859_1_to_utf8` | `LATIN1` | `UTF8` |
| `iso_8859_2_to_utf8` | `LATIN2` | `UTF8` |
| `iso_8859_2_to_windows_1250` | `LATIN2` | `WIN1250` |
| `iso_8859_3_to_utf8` | `LATIN3` | `UTF8` |
| `iso_8859_4_to_utf8` | `LATIN4` | `UTF8` |
| `iso_8859_5_to_koi8_r` | `ISO_8859_5` | `KOI8R` |
| `iso_8859_5_to_utf8` | `ISO_8859_5` | `UTF8` |
| `iso_8859_5_to_windows_1251` | `ISO_8859_5` | `WIN1251` |
| `iso_8859_5_to_windows_866` | `ISO_8859_5` | `WIN866` |
| `iso_8859_6_to_utf8` | `ISO_8859_6` | `UTF8` |
| `iso_8859_7_to_utf8` | `ISO_8859_7` | `UTF8` |
| `iso_8859_8_to_utf8` | `ISO_8859_8` | `UTF8` |
| `iso_8859_9_to_utf8` | `LATIN5` | `UTF8` |
| `johab_to_utf8` | `JOHAB` | `UTF8` |
| `koi8_r_to_iso_8859_5` | `KOI8R` | `ISO_8859_5` |
| `koi8_r_to_utf8` | `KOI8R` | `UTF8` |
| `koi8_r_to_windows_1251` | `KOI8R` | `WIN1251` |
| `koi8_r_to_windows_866` | `KOI8R` | `WIN866` |
| `koi8_u_to_utf8` | `KOI8U` | `UTF8` |
| `sjis_to_euc_jp` | `SJIS` | `EUC_JP` |
| `sjis_to_utf8` | `SJIS` | `UTF8` |
| `windows_1258_to_utf8` | `WIN1258` | `UTF8` |
| `uhc_to_utf8` | `UHC` | `UTF8` |
| `utf8_to_big5` | `UTF8` | `BIG5` |
| `utf8_to_euc_cn` | `UTF8` | `EUC_CN` |
| `utf8_to_euc_jp` | `UTF8` | `EUC_JP` |
| `utf8_to_euc_kr` | `UTF8` | `EUC_KR` |
| `utf8_to_euc_tw` | `UTF8` | `EUC_TW` |
| `utf8_to_gb18030` | `UTF8` | `GB18030` |
| `utf8_to_gbk` | `UTF8` | `GBK` |
| `utf8_to_iso_8859_1` | `UTF8` | `LATIN1` |
| `utf8_to_iso_8859_10` | `UTF8` | `LATIN6` |
| `utf8_to_iso_8859_13` | `UTF8` | `LATIN7` |
| `utf8_to_iso_8859_14` | `UTF8` | `LATIN8` |
| `utf8_to_iso_8859_15` | `UTF8` | `LATIN9` |
| `utf8_to_iso_8859_16` | `UTF8` | `LATIN10` |
| `utf8_to_iso_8859_2` | `UTF8` | `LATIN2` |
| `utf8_to_iso_8859_3` | `UTF8` | `LATIN3` |
| `utf8_to_iso_8859_4` | `UTF8` | `LATIN4` |
| `utf8_to_iso_8859_5` | `UTF8` | `ISO_8859_5` |
| `utf8_to_iso_8859_6` | `UTF8` | `ISO_8859_6` |
| `utf8_to_iso_8859_7` | `UTF8` | `ISO_8859_7` |
| `utf8_to_iso_8859_8` | `UTF8` | `ISO_8859_8` |
| `utf8_to_iso_8859_9` | `UTF8` | `LATIN5` |
| `utf8_to_johab` | `UTF8` | `JOHAB` |
| `utf8_to_koi8_r` | `UTF8` | `KOI8R` |
| `utf8_to_koi8_u` | `UTF8` | `KOI8U` |
| `utf8_to_sjis` | `UTF8` | `SJIS` |
| `utf8_to_windows_1258` | `UTF8` | `WIN1258` |
| `utf8_to_uhc` | `UTF8` | `UHC` |
| `utf8_to_windows_1250` | `UTF8` | `WIN1250` |
| `utf8_to_windows_1251` | `UTF8` | `WIN1251` |
| `utf8_to_windows_1252` | `UTF8` | `WIN1252` |
| `utf8_to_windows_1253` | `UTF8` | `WIN1253` |
| `utf8_to_windows_1254` | `UTF8` | `WIN1254` |
| `utf8_to_windows_1255` | `UTF8` | `WIN1255` |
| `utf8_to_windows_1256` | `UTF8` | `WIN1256` |
| `utf8_to_windows_1257` | `UTF8` | `WIN1257` |
| `utf8_to_windows_866` | `UTF8` | `WIN866` |
| `utf8_to_windows_874` | `UTF8` | `WIN874` |
| `windows_1250_to_iso_8859_2` | `WIN1250` | `LATIN2` |
| `windows_1250_to_utf8` | `WIN1250` | `UTF8` |
| `windows_1251_to_iso_8859_5` | `WIN1251` | `ISO_8859_5` |
| `windows_1251_to_koi8_r` | `WIN1251` | `KOI8R` |
| `windows_1251_to_utf8` | `WIN1251` | `UTF8` |
| `windows_1251_to_windows_866` | `WIN1251` | `WIN866` |
| `windows_1252_to_utf8` | `WIN1252` | `UTF8` |
| `windows_1256_to_utf8` | `WIN1256` | `UTF8` |
| `windows_866_to_iso_8859_5` | `WIN866` | `ISO_8859_5` |
| `windows_866_to_koi8_r` | `WIN866` | `KOI8R` |
| `windows_866_to_utf8` | `WIN866` | `UTF8` |
| `windows_866_to_windows_1251` | `WIN866` | `WIN` |
| `windows_874_to_utf8` | `WIN874` | `UTF8` |
| `euc_jis_2004_to_utf8` | `EUC_JIS_2004` | `UTF8` |
| `utf8_to_euc_jis_2004` | `UTF8` | `EUC_JIS_2004` |
| `shift_jis_2004_to_utf8` | `SHIFT_JIS_2004` | `UTF8` |
| `utf8_to_shift_jis_2004` | `UTF8` | `SHIFT_JIS_2004` |
| `euc_jis_2004_to_shift_jis_2004` | `EUC_JIS_2004` | `SHIFT_JIS_2004` |
| `shift_jis_2004_to_euc_jis_2004` | `SHIFT_JIS_2004` | `EUC_JIS_2004` |

## 23.3.5. 더 읽을거리 {#MULTIBYTE-FURTHER-READING}

다음은 다양한 종류의 인코딩 체계에 대해 배우기 시작하기에 좋은 자료입니다.

*CJKV Information Processing: Chinese, Japanese, Korean & Vietnamese Computing*
:   `EUC_JP`, `EUC_CN`, `EUC_KR`, `EUC_TW`에 대한 자세한 설명이 있습니다.

[https://www.unicode.org/](https://www.unicode.org/)
:   Unicode Consortium의 웹사이트입니다.

[RFC 3629](https://datatracker.ietf.org/doc/html/rfc3629)
:   UTF-8(8비트 UCS/Unicode Transformation Format)이 여기에 정의되어 있습니다.

[^1]: 변환 이름은 표준 명명 체계를 따릅니다. 영숫자가 아닌 모든 문자를 밑줄로 바꾼 원본 인코딩의 공식 이름, `_to_`, 그리고 비슷하게 처리한 대상 인코딩 이름이 차례로 옵니다. 따라서 이 이름은 [표 23.3](#CHARSET-TABLE)에 보인 관례적인 인코딩 이름과 다를 때가 있습니다.
