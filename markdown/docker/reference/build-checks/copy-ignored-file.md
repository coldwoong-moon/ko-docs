<!-- 원문: https://docs.docker.com/reference/build-checks/copy-ignored-file/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CopyIgnoredFile

## 출력

```text
Attempting to Copy file "./tmp/Dockerfile" that is excluded by .dockerignore
```

## 설명

Dockerfile 안에서 Add나 Copy 지시어를 사용할 때는 이미지로 복사할 파일이 `.dockerignore`에 있는 패턴과 일치하지 않는지 확인해야 합니다.

`.dockerignore` 파일의 패턴과 일치하는 파일은 이미지를 빌드할 때 이미지의 컨텍스트에 존재하지 않습니다. 컨텍스트에 없는 파일을 복사하거나 추가하려고 하면 빌드 오류가 발생합니다.

## 예제

다음과 같은 `.dockerignore` 파일이 있다고 가정합니다.

```text
*/tmp/*
```

❌ 나쁨: .dockerignore로 제외된 "./tmp/Dockerfile" 파일을 복사하려고 합니다.

```dockerfile
FROM scratch
COPY ./tmp/helloworld.txt /helloworld.txt
```

✅ 좋음: .dockerignore로 제외되지 않은 파일을 복사합니다.

```dockerfile
FROM scratch
COPY ./forever/helloworld.txt /helloworld.txt
```
