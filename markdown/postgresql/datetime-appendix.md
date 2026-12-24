<!-- 원문: https://www.postgresql.org/docs/19/datetime-appendix.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 부록 B. 날짜/시간 지원 {#DATETIME-APPENDIX}

PostgreSQL은 모든 날짜/시간 입력을 지원하는 데 내부 휴리스틱 파서를 사용합니다. 날짜와 시간은 문자열로 입력되며, 필드에 어떤 종류의 정보가 있을 수 있는지 예비 판단을 거쳐 개별 필드로 나뉩니다. 각 필드를 해석하여 숫자 값을 할당하거나, 무시하거나, 거부합니다. 파서에는 월, 요일, 시간대를 포함한 모든 텍스트 필드에 대한 내부 조회 테이블이 들어 있습니다.

이 부록에는 이러한 조회 테이블의 내용에 대한 정보가 포함되어 있으며, 파서가 날짜와 시간을 디코딩하는 데 사용하는 단계를 설명합니다.

**목차**

-   [B.1. 날짜/시간 입력 해석](datetime-input-rules.md)
-   [B.2. 유효하지 않거나 모호한 타임스탬프 처리](datetime-invalid-input.md)
-   [B.3. 날짜/시간 키워드](datetime-keywords.md)
-   [B.4. 날짜/시간 구성 파일](datetime-config-files.md)
-   [B.5. POSIX 시간대 지정](datetime-posix-timezone-specs.md)
-   [B.6. 단위의 역사](datetime-units-history.md)
-   [B.7. 율리우스일](datetime-julian-dates.md)
