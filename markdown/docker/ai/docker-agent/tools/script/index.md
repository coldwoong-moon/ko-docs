<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/script/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Script 도구

_사용자 지정 셸 스크립트를 타입이 지정된 매개변수를 갖는 이름 있는 도구로 정의합니다._

## 개요

script 도구를 사용하면 사용자 지정 셸 스크립트를 이름 있는 도구로 정의할 수 있습니다. 에이전트가 명령을 작성하는 범용 [shell 도구](../shell/index.md)와 달리, script 도구는 미리 정의된 명령을 실행합니다. 범위가 명확한 안전한 작업을 설명적인 이름으로 노출하는 데 적합합니다.

## 구성

### 간단한 스크립트

```yaml
toolsets:
  - type: script
    shell:
      run_tests:
        cmd: task test
        description: Run the project test suite
      lint:
        cmd: task lint
        description: Run the linter
```

### 매개변수가 있는 스크립트

`${param}` 보간과 JSON Schema를 사용해 타입이 지정된 인수를 정의합니다.

```yaml
toolsets:
  - type: script
    shell:
      deploy:
        cmd: ./scripts/deploy.sh ${env}
        description: Deploy to an environment
        args:
          env:
            type: string
            enum: [staging, production]
        required: [env]
```

## 속성

| 속성                              | 타입   | 설명                                                       |
| --------------------------------- | ------ | ---------------------------------------------------------- |
| `shell.<name>.cmd`                | string | 실행할 셸 명령(`${arg}` 보간 지원)                         |
| `shell.<name>.description`        | string | 모델에 표시되는 설명                                       |
| `shell.<name>.args`               | object | 매개변수 정의(JSON Schema 속성)                            |
| `shell.<name>.required`           | array  | 필수 매개변수 이름                                         |
| `shell.<name>.env`                | object | 이 스크립트의 환경 변수                                    |
| `shell.<name>.working_dir`        | string | 스크립트를 실행할 작업 디렉터리                            |

!!! tip "Tip"

    **Script와 Shell 비교**

    에이전트가 임의의 명령을 실행해야 하면 [shell 도구](../shell/index.md)를 사용하세요. 명확한 이름과 타입이 지정된 매개변수를 갖춘 특정한 사전 정의 작업을 노출하려면 script 도구를 사용하세요. 에이전트의 자유도는 줄지만 안전성은 높아집니다.
