<!-- 원문: https://docs.docker.com/dhi/migration/migrate-with-ai/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Gordon을 사용하여 마이그레이션하기

**제공 상태:** 실험적<br>
**요구 사항:** Docker Desktop [4.38.0](https://docs.docker.com/desktop/release-notes/#4380) 이상

Gordon을 사용하면 Dockerfile이 Docker Hardened Images(DHI)를 사용하도록 자동으로 마이그레이션할 수 있습니다.

1. Gordon이 [활성화](../../ai/gordon/index.md#enable-ask-gordon)되어 있는지 확인합니다.
2. 터미널에서 Dockerfile이 있는 디렉터리로 이동합니다.
3. 어시스턴트와 대화를 시작합니다.

    ```bash
    docker ai
    ```

4. 다음을 입력합니다.

    ```console
    "Migrate my dockerfile to DHI"
    ```

5. 어시스턴트와의 대화를 따라갑니다. 어시스턴트가 Dockerfile을 편집하므로, 파일 시스템 등에 대한 접근을 요청하면 `yes`를 입력하여 어시스턴트가 계속 진행하도록 허용합니다.

마이그레이션이 완료되면 다음과 같은 성공 메시지가 표시됩니다.

```text
The migration to Docker Hardened Images (DHI) is complete. The updated Dockerfile
successfully builds the image, and no vulnerabilities were detected in the final image.
The functionality and optimizations of the original Dockerfile have been preserved.
```

!!! important "Important"

    다른 AI 도구와 마찬가지로 어시스턴트가 편집한 내용을 확인하고 이미지를 테스트해야 합니다.
