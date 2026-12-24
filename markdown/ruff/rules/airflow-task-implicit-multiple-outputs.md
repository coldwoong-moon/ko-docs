<!-- 원문: https://docs.astral.sh/ruff/rules/airflow-task-implicit-multiple-outputs/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# airflow-task-implicit-multiple-outputs (AIR202)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.14">0.15.14</a>부터) ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27airflow-task-implicit-multiple-outputs%27%20OR%20AIR202)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fairflow%2Frules%2Ftask_implicit_multiple_outputs.rs#L56" target="_blank">소스 보기</a>
</small>

**[Airflow](../rules.md#airflow-air)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`multiple_outputs` 동작이 명시적으로 설정되지 않고 Airflow의 런타임 추론으로 결정되는 `@task` 데코레이트 함수를 검사합니다.

## 왜 나쁜가요?

런타임에 Airflow는 반환 타입 어노테이션에서 `multiple_outputs`를 추론합니다. 어노테이션이 `collections.abc.Mapping`의 하위 클래스로 해석되면 반환값은 키마다 하나의 `XCom`으로 분할되고, 그렇지 않으면 단일 `XCom`으로 저장됩니다. 이는 타입 지정과 `XCom` 레이아웃을 알아차리기 어려운 방식으로 결합하므로, 반환 어노테이션의 이름을 바꾸거나 제거하거나 세분화하면 Dag의 `XCom` 동작이 조용히 바뀝니다.

`multiple_outputs=`를 명시적으로 전달하면 작성자의 의도가 분명해지고, 향후 추론 방식의 변경으로부터 Dag를 보호하며, 이 매개변수에 대한 인식도 높아집니다.

## 예제

```python
from airflow.sdk import task


@task
def extract() -> dict:
    return {"x": 1, "y": 2}
```

다음과 같이 고칩니다.

```python
from airflow.sdk import task


@task(multiple_outputs=True)
def extract() -> dict:
    return {"x": 1, "y": 2}
```

## 수정 안전성

이 수정은 항상 안전하지 않은 것으로 표시됩니다. 삽입되는 값은 Airflow의 현재 추론을 그대로 반영하지만(반환 어노테이션이 `Mapping` 하위 클래스이면 `True`, 그렇지 않으면 `False`), 작성자가 다른 `XCom` 레이아웃을 의도했을 수 있으며, 반환 경로가 여러 개인 함수가 항상 dict를 반환하지는 않을 수 있기 때문입니다.
