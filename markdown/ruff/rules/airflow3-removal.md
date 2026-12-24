<!-- 원문: https://docs.astral.sh/ruff/rules/airflow3-removal/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# airflow3-removal (AIR301)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.13.0">0.13.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27airflow3-removal%27%20OR%20AIR301)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fairflow%2Frules%2Fremoval_in_3.rs#L46" target="_blank">소스 보기</a>
</small>

**[Airflow](../rules.md#airflow-air)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

사용 중단된 Airflow 함수와 값의 사용을 검사합니다.

## 왜 나쁜가요?

Airflow 3.0은 사용 중단된 여러 함수, 멤버 및 기타 값을 제거했습니다. 일부에는 더 현대적인 대체 수단이 있습니다. 나머지는 용도가 너무 한정적이어서 Airflow에서 계속 유지 관리할 가치가 없다고 판단되었습니다.

## 예제

```python
from airflow.utils.dates import days_ago


yesterday = days_ago(today, 1)
```

다음과 같이 고칩니다.

```python
from datetime import timedelta


yesterday = today - timedelta(days=1)
```
