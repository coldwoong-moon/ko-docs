<!-- 원문: https://docs.docker.com/compose/how-tos/environment-variables/best-practices/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose에서 환경 변수를 사용하는 모범 사례

#### 민감한 정보를 안전하게 처리하기

환경 변수에 민감한 데이터를 포함할 때는 주의하세요. 민감한 정보를 관리하려면 [시크릿](../use-secrets.md) 사용을 고려하세요.

#### 환경 변수 우선순위 이해하기

Docker Compose가 여러 소스(`.env` 파일, 셸 변수, Dockerfile)에서 온 [환경 변수의 우선순위](envvars-precedence.md)를 처리하는 방식을 알아 두세요.

#### 특정 환경 파일 사용하기

개발, 테스트, 프로덕션 같은 서로 다른 환경에 애플리케이션이 어떻게 적응하는지 고려하고, 필요에 따라 다른 `.env` 파일을 사용하세요.

#### 보간 알아 두기

동적인 구성을 위해 Compose 파일 안에서 [보간](variable-interpolation.md)이 동작하는 방식을 이해하세요.

#### 명령줄 재정의

컨테이너를 시작할 때 명령줄에서 [환경 변수를 재정의](set-environment-variables.md#cli)할 수 있다는 점을 알아 두세요. 테스트하거나 임시로 변경할 때 유용합니다.
