<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/webhooks/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 웹훅

웹훅을 사용하면 저장소의 푸시 이벤트에 대한 응답으로 다른 서비스에서 작업을 일으킬 수 있습니다. 웹훅은 Docker Hub에서 정의한 URL로 전송되는 POST 요청입니다.

## 사전 요구 사항

개인 저장소의 경우 저장소 소유자만 웹훅을 만들 수 있습니다. 협력자는 웹훅을 만들 수 없습니다.

조직 저장소의 경우 조직 소유자나 편집자, 또는 저장소에 대한 관리자 권한이 있는 팀 구성원이어야 합니다. 자세한 내용은 [조직 팀](access.md#organization-teams)을 참고하세요.

Docker Hub API를 사용해 웹훅을 만들려면 다음 가운데 하나로 인증합니다.

- 삭제 권한이 있는 [개인 접근 토큰](https://docs.docker.com/security/access-tokens/personal-access-tokens/)
- `scope-webhook-edit` 범위 이상의 [조직 접근 토큰](https://docs.docker.com/security/access-tokens/organization-access-tokens/)

## 웹훅 만들기

웹훅을 만들려면 다음과 같이 합니다.

1. 선택한 저장소에서 **Webhooks** 탭을 선택합니다.
2. 웹훅의 이름을 입력합니다.
3. 대상 웹훅 URL을 입력합니다. 웹훅 POST 요청이 전달되는 곳입니다. URL은 255자 이하여야 합니다.
4. **Create**를 선택합니다.

## 웹훅 전달 기록 보기

웹훅의 기록을 보려면 다음과 같이 합니다.

1. **Current Webhooks section** 아래의 웹훅 위에 마우스를 올립니다.
2. **Menu options** 아이콘을 선택합니다.
3. **View History**를 선택합니다.

그러면 전달 기록과 POST 요청 전달의 성공 여부를 볼 수 있습니다.

## 웹훅 페이로드 예

웹훅 페이로드의 JSON 형식은 다음과 같습니다.

```json
{
  "callback_url": "https://registry.hub.docker.com/u/svendowideit/testhook/hook/2141b5bi5i5b02bec211i4eeih0242eg11000a/",
  "push_data": {
    "pushed_at": 1417566161,
    "pusher": "trustedbuilder",
    "tag": "latest"
  },
  "repository": {
    "comment_count": 0,
    "date_created": 1417494799,
    "description": "",
    "dockerfile": "#\n# BUILD\u0009\u0009docker build -t svendowideit/apt-cacher .\n# RUN\u0009\u0009docker run -d -p 3142:3142 -name apt-cacher-run apt-cacher\n#\n# and then you can run containers with:\n# \u0009\u0009docker run -t -i -rm -e http_proxy http://192.168.1.2:3142/ debian bash\n#\nFROM\u0009\u0009ubuntu\n\n\nVOLUME\u0009\u0009[/var/cache/apt-cacher-ng]\nRUN\u0009\u0009apt-get update ; apt-get install -yq apt-cacher-ng\n\nEXPOSE \u0009\u00093142\nCMD\u0009\u0009chmod 777 /var/cache/apt-cacher-ng ; /etc/init.d/apt-cacher-ng start ; tail -f /var/log/apt-cacher-ng/*\n",
    "full_description": "Docker Hub based automated build from a GitHub repo",
    "is_official": false,
    "is_private": true,
    "is_trusted": true,
    "name": "testhook",
    "namespace": "svendowideit",
    "owner": "svendowideit",
    "repo_name": "svendowideit/testhook",
    "repo_url": "https://registry.hub.docker.com/u/svendowideit/testhook/",
    "star_count": 0,
    "status": "Active"
  }
}
```

!!! note "Note"

    `callback_url` 필드는 레거시 필드이며 더 이상 지원되지 않습니다.

미러링된 [Docker Hardened Image](https://docs.docker.com/dhi/) 저장소의 웹훅에는 푸시된 빌드의 취약점과 패키지 변경 사항을 설명하는 `dhi_metadata` 객체가 추가로 포함됩니다. 자세한 내용은 [웹훅으로 동기화 자동화하기](https://docs.docker.com/dhi/how-to/mirror/#automate-syncing-with-webhooks)를 참고하세요.
