<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/git-sync-setup/set-up-extend/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 즉시 가져오기와 풀 리퀘스트의 대시보드 미리 보기 설정하기

[설정](index.md) 후 선택적으로 풀 리퀘스트 알림과 대시보드 변경 사항의 이미지 미리 보기를 활성화하여 Git Sync를 확장할 수 있습니다.

| 기능 | 이점 | 요구 사항 |
| ------------------------------------------------ | ----------------------------------------------------------------- | -------------------------------------- |
| 풀 리퀘스트의 변경 사항을 요약하는 표 | 변경 사항을 GitHub에 다시 저장하는 편리한 방법 | 웹훅 설정 |
| PR의 대시보드 미리 보기 이미지 | Grafana 외부의 풀 리퀘스트에 표시되는 대시보드 변경 사항의 스냅숏 | 이미지 렌더러 및 웹훅 설정 |

## 실시간 알림과 풀 리퀘스트 통합을 위한 웹훅 설정하기

실시간 알림(또는 자동 가져오기)은 Grafana Cloud에서 기본적으로 활성화되고 설정되어 있습니다.

Grafana OSS/Enterprise에서 Git Sync는 웹훅을 사용하여 GitHub 공개 저장소의 실시간 업데이트를 활성화하거나 풀 리퀘스트 통합을 활성화합니다. 웹훅이 없으면 폴링 간격은 설정 중에 지정되며 기본값은 60초입니다. Cloudflare에서 관리하는 도메인을 사용하는 Cloudflare Tunnels, 포트 포워딩과 DNS 옵션, `ngrok` 같은 도구 등 선호하는 서비스나 도구로 웹훅을 설정할 수 있습니다.

웹훅을 설정하는 방법은 다음과 같습니다.

1. Grafana 인스턴스를 공용 인터넷에 노출합니다.
    - 포트 포워딩과 DNS, `ngrok` 또는 선호하는 다른 방법을 사용하세요.
    - GitHub 액세스 토큰에 설정된 권한이 이 통신에 대한 권한을 부여합니다.
1. 공개 URL을 확보한 후 Grafana 설정 파일에 추가합니다.

    ```ini
    [server]
    root_url = https://<PUBLIC_DOMAIN>
    ```

1. *`<PUBLIC_DOMAIN>`* 값을 공개 도메인으로 바꿉니다.

설정된 웹훅을 확인하려면 **Administration > General > Provisioning**으로 이동하여 GitHub 저장소의 **View** 링크를 클릭합니다.

### 웹훅 제한

Git Sync는 저장소 연결마다 자체 웹훅을 등록하므로 여러 Grafana 인스턴스가 같은 저장소를 동기화하면 각 연결이 이 총수에 더해집니다. [Git 제공업체는](#webhook-limitations-per-provider) 저장소마다 설정할 수 있는 웹훅 수를 제한하므로 제한을 초과하면 Git 제공업체가 새 웹훅을 거부합니다.

예를 들어 GitHub에서는 다음과 같은 오류가 발생할 수 있습니다.

```
GitHub API error (HTTP 422: Validation Failed: The "pull_request" event cannot have more than 20 hooks; The "push" event cannot have more than 20 hooks)
```

이 제한에 도달하면 다음 중 하나를 수행할 수 있습니다.

- 저장소의 **Settings > Webhooks** 페이지에서 사용하지 않거나 중복된 웹훅을 제거합니다.
- 실시간 동기화가 필요하지 않은 연결의 웹훅 통합을 비활성화하여 해당 인스턴스가 대신 일정 간격으로 폴링하도록 합니다. 웹훅 통합을 비활성화하려면 [웹훅 옵션](index.md#webhook-options)을 참고하세요.

#### 제공업체별 웹훅 제한

다음 제한이 적용됩니다.

- GitHub는 저장소마다 `push`, `pull_request` 같은 이벤트 유형당 웹훅을 20개로 제한합니다. 자세한 내용은 공식 [GitHub 웹훅 문서](https://docs.github.com/en/webhooks/types-of-webhooks)를 참고하세요.
- GitLab의 기본값은 프로젝트당 웹훅 100개, 그룹당 50개이며, 하위 그룹의 웹훅은 상위 그룹 제한에 포함되지 않습니다. 자세한 내용은 [GitLab 설정](https://docs.gitlab.com/user/gitlab_com/#other-limits)을 참고하세요.
- BitBucket은 저장소당 웹훅을 50개로 제한합니다. 자세한 내용은 [BitBucket 웹훅 문서](https://support.atlassian.com/bitbucket-cloud/docs/manage-webhooks/#Create-webhooks)를 참고하세요.

### 공개적으로 접근 가능한 URL 설정하기

`[server] root_url`이 내부 주소를 가리켜야 하는 경우(예: Grafana가 Kubernetes 클러스터의 비공개 인그레스 뒤에서 실행되는 경우) 대신 `[provisioning] public_root_url`로 공개적으로 접근 가능한 URL을 설정합니다. 이 URL은 Git 제공업체에 웹훅 콜백을 등록할 때와, Git 제공업체의 서버가 공용 인터넷에서 가져오는 풀 리퀘스트 댓글에 포함된 스크린샷 이미지의 기준 주소로 사용됩니다.

```ini
[server]
root_url = http://internal.cluster.local

[provisioning]
public_root_url = https://<PUBLIC_DOMAIN>
```

저장소별 `spec.webhook.baseUrl` 필드는 웹훅 등록에서 여전히 `public_root_url`을 재정의하며, 스크린샷 URL은 항상 `public_root_url`(설정하지 않은 경우 `root_url`)을 사용합니다.

### 필요한 경로만 노출하기

보안 구성상 Grafana 인스턴스를 공개적으로 노출할 수 없다면 Git 제공업체의 IP 주소를 허용 목록에 추가하거나 필요한 경로만 노출할 수 있습니다.

Grafana와 Git 서버 간의 트래픽에 대한 정보는 [네트워크 연결 및 IP 허용 목록](set-up-before.md#network-connectivity-and-ip-allowlisting)을 참고하세요.

노출해야 하는 경로를 정규식으로 나타내면 `/apis/provisioning\.grafana\.app/v0(alpha1)?/namespaces/[^/]+/repositories/[^/]+/(webhook|render/.*)$`입니다.

## 대시보드 미리 보기를 위한 이미지 렌더링 설정하기

!!! caution

    Grafana OSS와 Grafana Enterprise에서만 사용할 수 있습니다.

풀 리퀘스트에 대시보드 업데이트의 시각적 미리 보기를 직접 추가하도록 이미지 렌더링을 설정하려면 Grafana 인스턴스에 **Grafana Image Renderer를 설치**하세요. 자세한 내용과 설치 지침은 [Image Renderer 서비스](https://github.com/grafana/grafana-image-renderer)를 참고하세요.

이미지 렌더링에는 웹훅이 필요합니다.

## 다음 단계

Git Sync 사용에 대해 더 알아보려면 다음 문서를 참고하세요.

- [Git Sync 설정하기](index.md)
- [리소스 내보내기](../add-resources/index.md)
- [프로비저닝된 저장소 다루기](../use-git-sync.md)
- [프로비저닝된 대시보드 다루기](../provisioned-dashboards.md)
- [Git Sync 배포 시나리오](../scenarios/index.md)
