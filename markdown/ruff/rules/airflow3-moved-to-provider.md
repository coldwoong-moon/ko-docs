<!-- 원문: https://docs.astral.sh/ruff/rules/airflow3-moved-to-provider/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# airflow3-moved-to-provider (AIR302)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.13.0">0.13.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27airflow3-moved-to-provider%27%20OR%20AIR302)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fairflow%2Frules%2Fmoved_to_provider_in_3.rs#L38" target="_blank">소스 보기</a>
</small>

**[Airflow](../rules.md#airflow-air)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

프로바이더로 옮겨진 Airflow 함수와 값(예: `apache-airflow-providers-fab`)의 사용을 검사합니다.

## 왜 나쁜가요?

Airflow 3.0은 사용 중단된 여러 함수, 멤버 및 기타 값을 프로바이더로 옮겼습니다. 사용자는 해당 프로바이더를 설치하고 원래 사용처를 프로바이더에 있는 것으로 바꿔야 합니다.

## 예제

```python
from airflow.auth.managers.fab.fab_auth_manager import FabAuthManager

fab_auth_manager_app = FabAuthManager().get_fastapi_app()
```

다음과 같이 고칩니다.

```python
from airflow.providers.fab.auth_manager.fab_auth_manager import FabAuthManager

fab_auth_manager_app = FabAuthManager().get_fastapi_app()
```
