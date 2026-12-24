<!-- 원문: https://docs.docker.com/reference/build-checks/secrets-used-in-arg-or-env/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# SecretsUsedInArgOrEnv

## 출력

```text
Potentially sensitive data should not be used in the ARG or ENV commands
```

## 설명

로컬 개발 중에 환경 변수를 통해 실행 중인 프로세스에 시크릿을 전달하는 것은 흔하지만, `ENV`나 `ARG`를 사용해 Dockerfile에 시크릿을 설정하는 것은 최종 이미지에 남으므로 안전하지 않습니다. 이 규칙은 `ENV`와 `ARG` 키가 민감한 데이터를 담고 있음을 나타내는 위반을 보고합니다.

`ARG`나 `ENV` 대신 시크릿 마운트를 사용해야 합니다. 시크릿 마운트는 안전한 방식으로 시크릿을 빌드에 노출하며 최종 이미지나 그 메타데이터에 남지 않습니다. [빌드 시크릿](../../build/building/secrets.md)을 참고하세요.

## 예제

❌ 나쁨: ARG를 사용해 AWS 자격 증명을 전달합니다.

```dockerfile
ARG AWS_ACCESS_KEY_ID
ARG AWS_SECRET_ACCESS_KEY
RUN aws s3 cp s3://my-bucket/file .
```

✅ 좋음: 환경 변수와 함께 시크릿 마운트를 사용합니다.

```dockerfile
RUN --mount=type=secret,id=aws_key_id,env=AWS_ACCESS_KEY_ID \
    --mount=type=secret,id=aws_secret_key,env=AWS_SECRET_ACCESS_KEY \
    aws s3 cp s3://my-bucket/file .
```

이 시크릿으로 빌드하려면 다음과 같이 합니다.

```console
$ docker buildx build \
    --secret id=aws_key_id,env=AWS_ACCESS_KEY_ID \
    --secret id=aws_secret_key,env=AWS_SECRET_ACCESS_KEY .
```
