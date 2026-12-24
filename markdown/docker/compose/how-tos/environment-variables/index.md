<!-- 원문: https://docs.docker.com/compose/how-tos/environment-variables/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose의 환경 변수

Docker Compose의 환경 변수와 보간을 사용하면 재사용할 수 있고 유연한 구성을 만들 수 있습니다. 이렇게 하면 Docker화된 애플리케이션을 여러 환경에서 더 쉽게 관리하고 배포할 수 있습니다.

!!! tip "Tip"

    환경 변수를 사용하기 전에 먼저 모든 정보를 읽고 Docker Compose의 환경 변수를 전체적으로 파악하세요.

이 절에서는 다음을 다룹니다.

- [컨테이너의 환경에서 환경 변수를 설정하는 방법](set-environment-variables.md)
- [컨테이너의 환경에서 환경 변수 우선순위가 동작하는 방식](envvars-precedence.md)
- [미리 정의된 환경 변수](envvars.md)

다음도 다룹니다.

- [보간](variable-interpolation.md)을 사용해 Compose 파일에서 변수를 설정하는 방법과 보간이 컨테이너의 환경과 어떤 관련이 있는지
- 몇 가지 [모범 사례](best-practices.md)
