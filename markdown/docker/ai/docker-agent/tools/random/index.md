<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/random/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Random 도구

`random` 도구 세트는 에이전트가 선택한 최솟값과 최댓값 사이(**둘 다 포함**)에서 균등하게 무작위 정수를 생성하는 `random_int`를 노출합니다. 외부 의존성이 필요하지 않으며 파일이나 외부 상태를 수정하지 않습니다.

## 구성

```yaml
agents:
  root:
    model: openai/gpt-5-mini
    instruction: Use random_int to roll dice and make random choices.
    toolsets:
      - type: random
```

경곗값은 도구 세트 구성이 아니라 도구 호출 인수이며, 에이전트가 호출할 때마다 선택합니다.

## 매개변수

| 매개변수 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| `min` | integer | ✓ | 범위에 포함되는 최솟값입니다. |
| `max` | integer | ✓ | 범위에 포함되는 최댓값입니다. `min`보다 크거나 같아야 합니다. |

이 도구는 생성된 정수를 반환합니다. 음수 경곗값을 지원하며, `min`을 `max`와 같게 설정하면 그 값을 반환합니다. 경곗값은 부호 있는 64비트 정수 범위에 들어가야 합니다. 경곗값이 없거나 `min > max`이면 오류가 발생합니다.

육면체 주사위의 경우 에이전트는 다음과 같이 호출합니다.

```json
{"min": 1, "max": 6}
```

동전 던지기에는 `min: 0`과 `max: 1`을 사용하고 결과를 앞면 또는 뒷면에 대응시킵니다.

성공한 추첨은 중복 호출 루프 감지를 유발하지 않고 동일한 인수를 반복할 수 있습니다. 실패한 호출은 여전히 해당 제한에 포함됩니다. 모델 턴 수를 제한하려면 에이전트의 `max_iterations`를 설정하세요. 기본값은 무제한입니다.

실행 가능한 예제는 [`examples/random.yaml`](https://github.com/docker/docker-agent/blob/main/examples/random.yaml)을 참고하세요.
