<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/extensions/validate/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 확장 유효성 검사하기

확장을 공유하거나 게시하기 전에 유효성을 검사하세요. 유효성 검사를 통해 확장이 다음을 충족하는지 확인할 수 있습니다.

- 마켓플레이스에 올바르게 표시되는 데 필요한 [이미지 레이블](labels.md)과 함께 빌드되었습니다.
- 문제없이 설치되고 실행됩니다.

Extensions CLI를 사용하면 확장을 로컬에 설치하고 실행하기 전에 유효성을 검사할 수 있습니다.

유효성 검사는 확장의 `Dockerfile`이 모든 필수 레이블을 지정하는지, 메타데이터 파일이 JSON 스키마 파일에 비추어 유효한지 확인합니다.

유효성을 검사하려면 다음을 실행하세요.

```console
$ docker extension validate <name-of-your-extension>
```

확장이 유효하면 다음 메시지가 표시됩니다.

```console
The extension image "name-of-your-extension" is valid
```

이미지를 빌드하기 전에 `metadata.json` 파일만 유효성을 검사할 수도 있습니다.

```console
$ docker extension validate /path/to/metadata.json
```

`metadata.json` 파일의 유효성 검사에 사용되는 JSON 스키마는 [릴리스 페이지](https://github.com/docker/extensions-sdk/releases/latest)에서 찾을 수 있습니다.
