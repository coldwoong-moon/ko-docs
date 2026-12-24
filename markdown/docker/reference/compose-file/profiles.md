<!-- 원문: https://docs.docker.com/reference/compose-file/profiles/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프로파일

프로파일을 사용하면 개발, 테스트, 디버깅처럼 특정 환경이나 작업에 필요한 Compose 애플리케이션의 일부만 실행할 수 있습니다.

프로파일을 사용하려면 [서비스](services.md)나 [작업](jobs.md)에 `profiles` 속성을 추가합니다. 프로파일 이름의 목록을 받습니다.

- `profiles` 속성이 없는 경우: 서비스나 작업이 항상 활성화됩니다.
- `profiles`가 있는 경우: 프로파일 가운데 하나 이상이 활성화되었을 때만 서비스나 작업이 활성화됩니다.

Compose는 프로파일이 모두 비활성인 서비스나 작업을 무시합니다. `docker compose run <name>`처럼 명령에서 이름을 지정한 경우는 예외입니다.

프로파일은 서비스와 작업에만 영향을 줍니다. 네트워크, 볼륨, configs, 시크릿 같은 다른 모든 최상위 요소는 항상 활성 상태입니다.

!!! note "Note"

    서비스는 활성 프로파일에 있는 다른 서비스만 참조할 수 있습니다. `links`, `depends_on`, `service:<name>`으로 만든 참조는 가리키는 서비스의 프로파일을 활성화하지 않으며, 그 프로파일이 비활성이면 Compose가 오류를 반환합니다. `required: false`인 `depends_on` 항목은 대신 무시됩니다. `extends`를 사용하면 확장하는 서비스가 확장되는 서비스의 `profiles`를 상속하므로, 그 가운데 활성화된 것이 없으면 비활성 상태가 됩니다.

## 설명을 위한 예

```yaml
services:
  web:
    image: web_image

  test_lib:
    image: test_lib_image
    profiles:
      - test

  coverage_lib:
    image: coverage_lib_image
    depends_on:
      - test_lib
    profiles:
      - test

  debug_lib:
    image: debug_lib_image
    depends_on:
      - test_lib
    profiles:
      - debug
```

위의 예에서는 다음과 같습니다.

- 활성화된 프로파일이 없을 때 Compose 애플리케이션 모델을 파싱하면 `web` 서비스만 포함됩니다.
- `test` 프로파일이 활성화되면 모델에 `test_lib`와 `coverage_lib` 서비스와 항상 활성화되는 `web` 서비스가 포함됩니다.
- `debug` 프로파일이 활성화되면 모델에 `web`과 `debug_lib` 서비스가 모두 포함되지만 `test_lib`와 `coverage_lib`는 포함되지 않으므로, `debug_lib`의 `depends_on` 제약 조건과 관련해 모델이 유효하지 않습니다.
- `debug`와 `test` 프로파일이 활성화되면 모델에 모든 서비스 `web`, `test_lib`, `coverage_lib`, `debug_lib`가 포함됩니다.
- 실행할 서비스로 `test_lib`를 명시해 Compose를 실행하면 `test` 프로파일이 활성화되어 있지 않더라도 `test_lib`와 `test` 프로파일이 활성화됩니다.
- 실행할 서비스로 `coverage_lib`를 명시해 Compose를 실행하면 `coverage_lib` 서비스와 `test` 프로파일이 활성화되고 `depends_on` 제약 조건에 따라 `test_lib`를 함께 가져옵니다.
- 실행할 서비스로 `debug_lib`를 명시해 Compose를 실행하면 `debug_lib`와 `test_lib`에 나열된 공통 `profiles`가 없으므로 이 경우에도 `debug_lib`의 `depends_on` 제약 조건과 관련해 모델이 유효하지 않습니다.
- 실행할 서비스로 `debug_lib`를 명시하고 `test` 프로파일을 활성화해 Compose를 실행하면 `debug` 프로파일이 자동으로 활성화되고 `test_lib` 서비스를 의존성으로 가져와 `debug_lib`와 `test_lib` 두 서비스를 모두 시작합니다.

[Docker Compose](../../compose/how-tos/profiles.md)에서 `profiles`를 사용하는 방법을 알아보세요.
