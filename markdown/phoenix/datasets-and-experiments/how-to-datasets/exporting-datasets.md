<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/how-to-datasets/exporting-datasets | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋 내보내기

## CSV로 내보내기

데이터셋 페이지에서 데이터셋의 내용을 CSV로 내보내 다른 도구에서 사용할 수 있습니다.

## 파인튜닝용으로 내보내기

파인튜닝은 다음을 제공해 사용 가능한 모델을 더 잘 활용하게 해 줍니다.

* 프롬프팅보다 높은 품질의 결과

* 프롬프트에 들어갈 수 있는 것보다 많은 예제로 학습하는 능력

* 더 짧은 프롬프트로 인한 토큰 절약

* 지연 시간이 더 짧은 요청

파인튜닝은 프롬프트에 들어갈 수 있는 것보다 훨씬 많은 예제로 학습해 퓨샷 학습을 개선하며, 다양한 작업에서 더 나은 결과를 얻게 해 줍니다. **모델을 파인튜닝한 뒤에는 프롬프트에 그만큼 많은 예제를 제공할 필요가 없습니다.** 이는 비용을 절약하고 지연 시간이 더 짧은 요청을 가능하게 합니다. 데이터셋에 호환되는 입력과 출력이 있으면 Phoenix는 OpenAI 파인튜닝 JSONL을 기본적으로 내보냅니다.

## OpenAI Evals 내보내기

Evals는 대규모 언어 모델(LLM)이나 LLM으로 만든 시스템을 평가하는 프레임워크를 제공합니다. OpenAI Evals는 OpenAI 모델의 다양한 측면을 테스트하는 기존 평가 레지스트리와, 관심 있는 사용 사례에 대한 자체 사용자 지정 평가를 작성하는 기능을 제공합니다. 자체 데이터를 사용해 비공개 평가를 만들 수도 있습니다. Phoenix는 OpenAI Evals 형식을 JSONL로 기본적으로 내보낼 수 있으므로 OpenAI Evals와 함께 사용할 수 있습니다. 자세한 내용은 [https://github.com/openai/evals](https://github.com/openai/evals)를 참고하세요.

## CLI로 내보내기

[Phoenix CLI](https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-phoenix-cli)(`@arizeai/phoenix-cli`)는 데이터셋과 실험에 대한 명령줄 접근을 제공합니다.

```bash
npx @arizeai/phoenix-cli dataset get my-dataset --file dataset.json
npx @arizeai/phoenix-cli experiment list --dataset my-dataset ./experiments/
```

CLI는 [Claude Code](https://claude.com/product/claude-code), [Cursor](https://cursor.sh), [Windsurf](https://codeium.com/windsurf) 같은 AI 코딩 어시스턴트와 통합됩니다. Phoenix 데이터를 직접 가져와 분석하도록 요청하세요.

## 다음 단계

- [프롬프트](../../prompt-engineering/overview-prompts.md): 애플리케이션의 프롬프트를 버전으로 관리하고, 테스트하고, 개선합니다.
- [@arizeai/phoenix-cli](https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-phoenix-cli): 모든 명령과 옵션을 다룹니다.
- [@arizeai/phoenix-client](https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-phoenix-client): TypeScript 코드에서 데이터셋에 접근합니다.
