<!-- 원문: https://www.postgresql.org/docs/19/datetime-julian-dates.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# B.7. 율리우스일 {#DATETIME-JULIAN-DATES}

*율리우스일(Julian Date)* 체계는 날에 번호를 매기는 방법입니다. 이름이 혼동하기 쉽게 비슷하지만 율리우스력과는 관련이 없습니다. 율리우스일 체계는 프랑스 학자 Joseph Justus Scaliger(1540-1609)가 고안했으며, 그 이름은 아마도 Scaliger의 아버지인 이탈리아 학자 Julius Caesar Scaliger(1484-1558)에게서 따온 것으로 보입니다.

율리우스일 체계에서는 각 날에 JD 0(때때로 *바로 그* 율리우스일(*the* Julian Date)이라고 부릅니다)부터 시작하는 순차 번호가 있습니다. JD 0은 율리우스력으로 기원전 4713년 1월 1일, 그레고리력으로 기원전 4714년 11월 24일에 해당합니다. 율리우스일 계산은 천문학자가 야간 관측에 레이블을 붙이는 데 가장 자주 사용하므로, 날짜는 자정부터 자정까지가 아니라 UTC 정오부터 다음 UTC 정오까지입니다. JD 0은 기원전 4714년 11월 24일 UTC 정오부터 기원전 4714년 11월 25일 UTC 정오까지의 24시간을 가리킵니다.

PostgreSQL은 날짜의 입력과 출력에 율리우스일 표기를 지원하지만(또한 일부 내부 날짜/시간 계산에도 율리우스일을 사용하지만), 날짜가 정오부터 정오까지라는 세부 사항은 지키지 않습니다. PostgreSQL은 율리우스일을 일반 날짜와 마찬가지로 현지 자정부터 현지 자정까지인 것으로 취급합니다.

그러나 이 정의는 필요할 때 천문학적 정의를 얻는 방법도 제공합니다. 시간대 `UTC+12`에서 산술 연산을 하면 됩니다. 예를 들면 다음과 같습니다.

```text
=> SELECT extract(julian FROM '2021-06-23 7:00:00-04'::timestamptz AT TIME ZONE 'UTC+12');
           extract
------------------------------
 2459388.95833333333333333333
(1 row)
=> SELECT extract(julian FROM '2021-06-23 8:00:00-04'::timestamptz AT TIME ZONE 'UTC+12');
               extract
--------------------------------------
 2459389.0000000000000000000000000000
(1 row)
=> SELECT extract(julian FROM date '2021-06-23');
 extract
---------
 2459389
(1 row)
```
