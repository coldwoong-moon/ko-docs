<!-- 원문: https://docs.docker.com/compose/how-tos/multiple-compose-files/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 여러 Compose 파일 사용하기

이 절에는 여러 Compose 파일을 사용하는 방법에 대한 정보가 있습니다.

여러 Compose 파일을 사용하면 서로 다른 환경이나 워크플로에 맞게 Compose 애플리케이션을 사용자 지정할 수 있습니다. 수십 개의 컨테이너를 사용하고 소유권이 여러 팀에 분산된 대규모 애플리케이션에 유용합니다. 예를 들어 조직이나 팀이 모노레포를 사용한다면 각 팀이 애플리케이션의 일부를 실행하는 자체 "로컬" Compose 파일을 가질 수 있습니다. 그러면 다른 팀이 자신이 맡은 부분을 실행하는 예상 방법을 정의한 참조 Compose 파일을 제공해 주는 것에 의존해야 합니다. 복잡성이 코드에서 인프라와 구성 파일로 옮겨 갑니다.

여러 Compose 파일을 사용하는 가장 간단한 방법은 `-f` 플래그로 [병합](merge.md)하는 것입니다. 단순한 재정의에는 잘 동작하지만, 구성이 커지면 [병합 규칙](merge.md#merging-rules) 때문에 관리가 복잡해질 수 있습니다.

Docker Compose는 여러 Compose 파일을 사용할 때 이런 복잡성을 관리하는 두 가지 다른 옵션을 제공합니다. 프로젝트의 필요에 따라 다음과 같이 할 수 있습니다.

- 다른 Compose 파일을 참조하고 자신의 애플리케이션에서 사용할 부분을 선택해 [Compose 파일을 확장](extends.md)합니다. 일부 속성을 재정의할 수 있습니다.
- Compose 파일에 [다른 Compose 파일을 직접 포함](include.md)합니다.
