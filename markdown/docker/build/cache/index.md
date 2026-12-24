<!-- 원문: https://docs.docker.com/build/cache/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 빌드 캐시

같은 Docker 이미지를 여러 번 빌드할 때 빌드 캐시를 최적화하는 방법을 알면 빌드를 빠르게 실행하는 데 큰 도움이 됩니다.

## 빌드 캐시의 동작 방식

Docker의 빌드 캐시를 이해하면 빌드가 더 빨라지는 더 나은 Dockerfile을 작성할 수 있습니다.

다음 예는 C로 작성한 프로그램을 위한 작은 Dockerfile입니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM ubuntu:latest

RUN apt-get update && apt-get install -y build-essentials
COPY main.c Makefile /src/
WORKDIR /src/
RUN make build
```

이 Dockerfile의 각 지시어는 최종 이미지의 레이어가 됩니다. 이미지 레이어는 각 레이어가 앞선 레이어 위에 더 많은 콘텐츠를 더하는 스택으로 생각할 수 있습니다.

![이미지 레이어 다이어그램](../../../../docker/build/images/cache-stack.png.webp)

레이어가 바뀔 때마다 그 레이어를 다시 빌드해야 합니다. 예를 들어 `main.c` 파일의 프로그램을 변경했다고 합시다. 이 변경 뒤에는 변경 사항이 이미지에 나타나도록 `COPY` 명령을 다시 실행해야 합니다. 다시 말해 Docker가 이 레이어의 캐시를 무효화합니다.

레이어가 바뀌면 그 뒤에 오는 다른 모든 레이어도 영향을 받습니다. `COPY` 명령이 있는 레이어가 무효화되면 뒤따르는 모든 레이어도 다시 실행해야 합니다.

![캐시 무효화를 보여 주는 이미지 레이어 다이어그램](../../../../docker/build/images/cache-stack-invalidated.png.webp)

이것이 Docker 빌드 캐시의 핵심입니다. 레이어가 바뀌면 하위의 모든 레이어도 다시 빌드해야 합니다. 빌드 결과가 달라지지 않더라도 다시 실행해야 합니다.

## 기타 자료

캐시를 사용해 효율적으로 빌드하는 방법에 대한 자세한 내용은 다음을 참고하세요.

- [캐시 무효화](invalidation.md)
- [빌드 캐시 최적화](optimize.md)
- [가비지 컬렉션](garbage-collection.md)
- [캐시 저장소 백엔드](backends/index.md)
