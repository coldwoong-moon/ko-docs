<!-- 원문: https://www.postgresql.org/docs/19/datetime-config-files.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# B.4. 날짜/시간 구성 파일 {#DATETIME-CONFIG-FILES}

시간대 약어는 잘 표준화되어 있지 않으므로, PostgreSQL은 날짜/시간 입력에서 허용되는 약어 집합을 사용자 지정하는 수단을 제공합니다. 이러한 약어의 출처는 두 가지입니다.

1.  [TimeZone](runtime-config-client.md#GUC-TIMEZONE) 런타임 매개변수는 보통 IANA 시간대 데이터베이스에 있는 항목의 이름으로 설정됩니다. 해당 시간대에 널리 쓰이는 시간대 약어가 있으면 IANA 데이터에 나타나며, PostgreSQL은 IANA 데이터에 주어진 의미로 그 약어를 우선 인식합니다. 예를 들어 `timezone`이 `America/New_York`으로 설정되어 있으면 `EST`는 UTC-5로, `EDT`는 UTC-4로 이해됩니다. ([DateStyle](runtime-config-client.md#GUC-DATESTYLE)이 숫자가 아닌 시간대 약어를 선호하는 스타일로 설정되어 있으면, 이러한 IANA 약어는 날짜/시간 출력에도 사용됩니다.)

2.  약어가 현재 IANA 시간대에 없으면 [timezone_abbreviations](runtime-config-client.md#GUC-TIMEZONE-ABBREVIATIONS) 런타임 매개변수가 지정한 목록에서 찾습니다. `timezone_abbreviations` 목록은 주로 날짜/시간 입력이 현재 시간대가 아닌 시간대의 약어를 인식하게 하는 데 유용합니다. (이 약어는 날짜/시간 출력에는 사용되지 않습니다.)

`timezone_abbreviations` 매개변수는 모든 데이터베이스 사용자가 변경할 수 있지만, 가능한 값은 데이터베이스 관리자가 제어합니다. 이 값은 사실 설치 디렉터리의 `.../share/timezonesets/`에 저장된 구성 파일의 이름입니다. 관리자는 그 디렉터리에 파일을 추가하거나 변경하여 시간대 약어에 대한 로컬 정책을 설정할 수 있습니다.

`timezone_abbreviations`는 파일 이름이 모두 알파벳으로 되어 있다면 `.../share/timezonesets/`에 있는 어떤 파일 이름으로도 설정할 수 있습니다. (`timezone_abbreviations`에 알파벳이 아닌 문자를 금지하면 의도한 디렉터리 밖의 파일을 읽는 것은 물론, 편집기 백업 파일과 기타 관계없는 파일을 읽는 것도 방지됩니다.)

시간대 약어 파일에는 빈 줄과 `#`으로 시작하는 주석이 들어갈 수 있습니다. 주석이 아닌 줄은 다음 형식 중 하나여야 합니다.

```text
zone_abbreviation offset
zone_abbreviation offset D
zone_abbreviation time_zone_name
@INCLUDE file_name
@OVERRIDE
```

`zone_abbreviation`은 정의하는 약어 자체입니다. `offset`은 UTC로부터의 오프셋을 초 단위로 나타내는 정수이며, 양수는 그리니치 동쪽, 음수는 서쪽입니다. 예를 들어 -18000은 그리니치에서 서쪽으로 5시간, 즉 북미 동부 해안 표준시입니다. `D`는 시간대 이름이 표준시가 아니라 현지 일광 절약 시간을 나타냄을 표시합니다.

또는 IANA 시간대 데이터베이스에 정의된 시간대 이름을 참조하는 `time_zone_name`을 지정할 수 있습니다. 해당 시간대의 정의를 참조하여 그 약어가 그 시간대에서 사용 중이거나 사용된 적이 있는지 확인하고, 그렇다면 적절한 의미를 사용합니다. 즉, 값을 결정하려는 타임스탬프 시점에 사용되던 의미를 사용하고, 그 시점에 통용되지 않았다면 그 직전에 사용되던 의미를 사용하며, 그 시점 이후에만 사용되었다면 가장 오래된 의미를 사용합니다. 이 동작은 의미가 역사적으로 달라진 약어를 처리하는 데 필수적입니다. 약어가 나타나지 않는 시간대 이름으로 그 약어를 정의하는 것도 허용됩니다. 이 경우 약어를 사용하는 것은 시간대 이름을 풀어 쓰는 것과 같습니다.

!!! tip "Tip"

    UTC로부터의 오프셋이 한 번도 바뀌지 않은 약어를 정의할 때는 단순한 정수 `offset`을 사용하는 것이 좋습니다. 이러한 약어는 시간대 정의를 참조해야 하는 약어보다 처리 비용이 훨씬 적기 때문입니다.

`@INCLUDE` 구문을 사용하면 `.../share/timezonesets/` 디렉터리에 있는 다른 파일을 포함할 수 있습니다. 포함은 제한된 깊이까지 중첩할 수 있습니다.

`@OVERRIDE` 구문은 파일의 이후 항목이 이전 항목(일반적으로 포함된 파일에서 얻은 항목)을 재정의할 수 있음을 나타냅니다. 이 구문이 없으면 같은 시간대 약어에 대한 정의가 충돌할 때 오류로 간주합니다.

수정하지 않은 설치에서는 `Default` 파일에 세계 대부분 지역의 충돌하지 않는 모든 시간대 약어가 들어 있습니다. `Australia`와 `India` 지역을 위해 추가 파일이 제공됩니다. 이 파일들은 먼저 `Default` 파일을 포함한 다음 필요에 따라 약어를 추가하거나 수정합니다.

참고 목적으로 표준 설치에는 `Africa.txt`, `America.txt` 등의 파일도 들어 있으며, 여기에는 IANA 시간대 데이터베이스에 따라 사용 중인 것으로 알려진 모든 시간대 약어에 대한 정보가 들어 있습니다. 이 파일에 있는 시간대 이름 정의는 필요에 따라 사용자 지정 구성 파일로 복사하여 붙여 넣을 수 있습니다. 이 파일들은 이름에 점이 들어 있으므로 `timezone_abbreviations` 설정으로 직접 참조할 수 없다는 점에 유의하세요.

!!! note "Note"

    시간대 약어 집합을 읽는 동안 오류가 발생하면 새 값은 적용되지 않고 이전 집합이 유지됩니다. 데이터베이스를 시작하는 동안 오류가 발생하면 시작이 실패합니다.

!!! caution "Caution"

    구성 파일에 정의된 시간대 약어는 PostgreSQL에 내장된 시간대가 아닌 의미를 재정의합니다. 예를 들어 `Australia` 구성 파일은 (South Australian Standard Time을 나타내는) `SAT`를 정의합니다. 이 파일이 활성화되어 있으면 `SAT`는 토요일(Saturday)의 약어로 인식되지 않습니다.

!!! caution "Caution"

    `.../share/timezonesets/`에 있는 파일을 수정한다면 백업은 직접 해야 합니다. 일반적인 데이터베이스 덤프에는 이 디렉터리가 포함되지 않습니다.
