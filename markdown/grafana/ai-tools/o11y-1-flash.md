<!-- 원문: https://grafana.com/docs/grafana/latest/ai-tools/o11y-1-flash/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# O11y-1 Flash로 관측 가능성 워크플로 실행하기

!!! note

    O11y-1 Flash는 현재 [비공개 미리 보기](https://grafana.com/docs/release-life-cycle/) 상태입니다.

O11y-1 Flash는 관측 가능성 에이전트가 어디서 시작해야 하는지, 즉 어떤 서비스가 중요한지, 어떤 신호가 있는지, 그 신호를 어떻게 사용하는지 파악하도록 돕는 270억 매개변수의 오픈 웨이트 모델입니다. 데이터 소스를 찾고, 대시보드를 만들고 편집하고, 텔레메트리를 쿼리하고, 여러 신호에 걸쳐 인시던트를 조사하고, 결과를 해석하고, 도구 오류에서 복구합니다. 사용자가 모델을 직접 서빙하고 [오픈 소스 Grafana MCP 서버](https://grafana.com/docs/grafana/latest/ai-tools/mcp/)를 통해 Grafana에 연결합니다.

O11y-1 Flash는 도구 호출, 결과, 작업 단계, 시각적 증거를 포함한 관측 가능성 에이전트 궤적으로 학습한 Qwen3.8-27B의 LoRA 미세 조정 모델입니다. Apache 2.0 라이선스로 공개되었습니다.

O11y-1 Flash는 연구 개발용으로 설계되었습니다. Grafana Cloud와 BYOC(bring-your-own-cloud) 배포는 이번 릴리스에 포함되지 않습니다. Grafana Assistant는 이 모델을 사용하지 않습니다.

## 시작하기 전에

다음이 필요합니다.

- 27B 매개변수 모델을 서빙할 수 있는 하드웨어. BF16 체크포인트는 약 51GB이며, FP8 빌드를 사용하면 약 29GB로 줄어듭니다.
- [vLLM](https://docs.vllm.ai/) 0.33.0 이상.
- [오픈 소스 Grafana MCP 서버](https://grafana.com/docs/grafana/latest/ai-tools/mcp/)와 MCP 호환 에이전트 런타임.
- 워크플로에 필요한 권한으로 범위를 제한한 서비스 계정 토큰이 있는 Grafana 인스턴스(Grafana 9.0 이상).

## 모델 받기

[Hugging Face의 O11y-1 Flash 모델 카드](https://huggingface.co/grafanalabs/o11y-1-flash)에서 BF16 체크포인트를 다운로드합니다. 모델 카드에는 전체 학습 세부 정보, 벤치마크 결과, 그리고 동등한 품질로 25~28% 더 빠르게 실행되는 FP8 서빙 변형이 있습니다.

## 모델 서빙하기

추론 파서와 도구 호출 파서를 활성화하여 vLLM을 시작합니다.

```bash
vllm serve grafanalabs/o11y-1-flash \
  --reasoning-parser qwen3 \
  --enable-auto-tool-choice --tool-call-parser qwen3_xml \
  --speculative-config '{"method": "qwen3_next_mtp", "num_speculative_tokens": 3}' \
  --max-model-len 262144 --enable-prefix-caching
```

파서 플래그는 추론과 도구 호출을 원시 응답 텍스트 대신 vLLM의 구조화된 API 필드로 전달합니다. 기본 샘플링은 모델의 `generation_config.json`을 사용합니다. temperature 1.0, `top_p` 0.95, `top_k` 20입니다.

O11y-1 Flash는 기본적으로 중간 수준의 추론 강도로 사고 모드를 사용합니다. 사고 제어, 멀티모달 요청 형식, 프레임워크 호환성은 [Qwen3.8-27B 모델 카드](https://huggingface.co/Qwen/Qwen3.8-27B)를 참고하세요.

## Grafana에 연결하기

Grafana MCP 서버가 Grafana 인스턴스를 가리키게 합니다. `uv`가 설치되어 있다면 최소 클라이언트 설정은 다음과 같습니다.

```json
{
  "mcpServers": {
    "grafana": {
      "command": "uvx",
      "args": ["mcp-grafana"],
      "env": {
        "GRAFANA_URL": "https://your-grafana-instance",
        "GRAFANA_SERVICE_ACCOUNT_TOKEN": "<service-account-token>"
      }
    }
  }
}
```

이렇게 하면 MCP 서버가 시작됩니다. 에이전트 런타임도 O11y-1 Flash를 모델로 사용하도록 설정해야 합니다. 설치, 사용 가능한 도구, 설정 옵션은 [Grafana MCP 서버 문서](https://grafana.com/docs/grafana/latest/ai-tools/mcp/)를 참고하세요.

범위를 좁게 제한한 서비스 계정 토큰을 사용하세요. 워크플로에 필요한 권한만 부여하세요. 대시보드 쓰기, 인시던트 업데이트, 기타 변경 작업은 주변 시스템에서 승인하고 검토해야 합니다.

## 한계 이해하기

- O11y-1 Flash는 잘못된 쿼리를 생성하거나, 텔레메트리를 잘못 해석하거나, 근거 없는 결론을 내릴 수 있습니다. 출력을 검증하세요.
- 도구 호출과 프로덕션을 변경하는 작업은 모델 외부에서 승인해야 합니다.
- 이 모델은 모든 Grafana 제품, 데이터 소스, 쿼리 언어, 배포 설정을 다루지는 않습니다.
- Qwen3.8-27B와 미세 조정에 사용한 궤적의 한계를 그대로 이어받습니다.
- Grafana Cloud와 BYOC 배포는 이번 릴리스에서 지원되지 않습니다.

## 라이선스

O11y-1 Flash는 [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0)에 따라 배포됩니다. 이 모델은 [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B)의 미세 조정 모델입니다. 전체 라이선스 텍스트와 저작자 표시는 [모델 카드](https://huggingface.co/grafanalabs/o11y-1-flash)를 참고하세요.
