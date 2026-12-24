<!-- 원문: https://www.postgresql.org/docs/19/datetime-keywords.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# B.3. 날짜/시간 키워드 {#DATETIME-KEYWORDS}

[표 B.1](#DATETIME-MONTH-TABLE)은 월 이름으로 인식되는 토큰을 보여 줍니다.

<a id="DATETIME-MONTH-TABLE"></a>**표 B.1. 월 이름**

| 월 | 약어 |
| --- | --- |
| January | Jan |
| February | Feb |
| March | Mar |
| April | Apr |
| May |  |
| June | Jun |
| July | Jul |
| August | Aug |
| September | Sep, Sept |
| October | Oct |
| November | Nov |
| December | Dec |

[표 B.2](#DATETIME-DOW-TABLE)는 요일 이름으로 인식되는 토큰을 보여 줍니다.

<a id="DATETIME-DOW-TABLE"></a>**표 B.2. 요일 이름**

| 요일 | 약어 |
| --- | --- |
| Sunday | Sun |
| Monday | Mon |
| Tuesday | Tue, Tues |
| Wednesday | Wed, Weds |
| Thursday | Thu, Thur, Thurs |
| Friday | Fri |
| Saturday | Sat |

[표 B.3](#DATETIME-MOD-TABLE)은 다양한 수식 용도로 쓰이는 토큰을 보여 줍니다.

<a id="DATETIME-MOD-TABLE"></a>**표 B.3. 날짜/시간 필드 수식어**

| 식별자 | 설명 |
| --- | --- |
| `AM` | 시간이 12:00 이전임 |
| `AT` | 무시됨 |
| `JULIAN`, `JD`, `J` | 다음 필드가 율리우스일임 |
| `ON` | 무시됨 |
| `PM` | 시간이 12:00 이후임(12:00 포함) |
| `T` | 다음 필드가 시간임 |
