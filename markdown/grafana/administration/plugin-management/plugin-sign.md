<!-- 원문: https://grafana.com/docs/grafana/latest/administration/plugin-management/plugin-sign/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 플러그인 서명

*서명*이라고도 하는 플러그인 서명 검증은 플러그인이 변조되지 않았는지 확인하는 보안 조치입니다. 로드할 때 Grafana는 디지털 서명을 검사하고 검증하여 플러그인이 서명되었는지 확인합니다.

[플러그인 정책](https://grafana.com/legal/plugins/)에서 자세히 알아보세요.

## 검증은 어떻게 작동하나요?

시작할 때 Grafana는 플러그인 디렉터리에 있는 모든 플러그인의 서명을 검증합니다.

각 플러그인의 검증 결과를 보려면 **Configuration** -> **Plugins**로 이동하세요. 서명은 다음 서명 상태 중 하나일 수 있습니다.

| 서명 상태 | 설명 |
| ------------------ | ------------------------------------------------------------------------------- |
| Core | Grafana에 내장된 코어 플러그인입니다. |
| Invalid signature | 플러그인의 서명이 유효하지 않습니다. |
| Modified signature | 서명된 이후 플러그인이 변경되었습니다. 악의적인 의도를 나타낼 수 있습니다. |
| Unsigned | 플러그인이 서명되지 않았습니다. |
| Signed | 플러그인 서명이 성공적으로 검증되었습니다. |

### 플러그인이 서명되지 않으면 어떻게 되나요?

플러그인이 서명되지 않았으면 Grafana는 이를 로드하지도 시작하지도 않습니다. Grafana는 서버 로그에 오류 메시지도 기록합니다.

```bash
WARN[05-26|12:00:00] Some plugin scanning errors were found   errors="plugin '<plugin id>' is unsigned, plugin '<plugin id>' has an invalid signature"
```

## 플러그인 서명 수준

모든 플러그인은 *서명 수준*에 따라 서명됩니다. 서명 수준은 플러그인을 배포할 수 있는 방식을 결정합니다.

| **플러그인 수준** | **설명** |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Private | <p>비공개 플러그인은 자체 Grafana에서 사용하기 위한 것입니다. Grafana 커뮤니티에 배포할 수 없으며 Grafana 카탈로그에 게시되지 않습니다.</p> |
| Community | <p>커뮤니티 플러그인은 오픈 소스이며 비영리인 기술에 의존합니다.</p><p>커뮤니티 플러그인은 공식 Grafana 카탈로그에 게시되며 Grafana 커뮤니티에서 사용할 수 있습니다.</p> |
| Commercial | <p>상용 플러그인은 비공개 소스이거나 상업적으로 지원되는 기술에 의존합니다.</p><p>상용 플러그인은 공식 Grafana 카탈로그에 게시되며 Grafana 커뮤니티에서 사용할 수 있습니다.</p> |

## 서명되지 않은 플러그인 허용하기

!!! note

    Grafana Cloud에서는 서명되지 않은 플러그인이 지원되지 않습니다.

Grafana 인스턴스에서 서명되지 않은 플러그인을 실행하지 않는 것을 강력히 권장합니다. 하지만 위험을 알고 있으면서도 서명되지 않은 플러그인을 로드하려면 [설정](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#allow_loading_unsigned_plugins)을 참고하세요.

서명되지 않은 플러그인의 로드를 허용했다면 Grafana는 서버 로그에 경고 메시지를 기록합니다.

```bash
WARN[06-01|16:45:59] Running an unsigned plugin   pluginID=<plugin id>
```

!!! note

    플러그인을 개발하는 중이라면 개발 모드를 활성화하여 서명되지 않은 모든 플러그인을 허용할 수 있습니다.

## 직접 개발한 플러그인 서명하기

플러그인 개발자이고 플러그인에 서명하는 방법을 알고 싶다면 [플러그인 서명하기](https://grafana.com/developers/plugin-tools/publish-a-plugin/sign-a-plugin)를 참고하세요.
