<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/candle | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Candle

[Candle](https://github.com/huggingface/candle)은 Transformers 모델의 네이티브 Rust 구현을 제공하는 머신러닝 프레임워크입니다. [safetensors](https://huggingface.co/docs/safetensors/en/index)를 네이티브로 지원해 Transformers 모델을 직접 불러옵니다.

```rust
/// load model config
let config: Config = 
    serde_json::from_reader(std::fs::File::open(config_filename)?)?;

/// load safetensors and memory-maps them
let vb = unsafe {
    VarBuilder::from_mmaped_safetensors(&filenames, dtype, &device)?
};

/// materialize tensors from VarBuilder into model class
let model = Model::new(args.use_flash_attn, &config, vb)?;
```

## Transformers 통합

1. [hf-hub](https://github.com/huggingface/hf-hub) 크레이트는 로컬 [Hugging Face 캐시](../installation.md#cache-directory)에 모델이 있는지 확인합니다. 없으면 Hub에서 모델 가중치와 설정을 내려받습니다.
2. [VarBuilder](https://github.com/huggingface/candle/blob/f526033db7ea880c7189628a2dc00e3e2008a9e7/candle-nn/src/var_builder.rs#L38)는 safetensor 파일을 지연 방식으로 불러옵니다. state-dict 키 이름을 모델 레이어를 나타내는 Rust 구조체에 매핑합니다. 이는 Transformers가 가중치를 구성하는 방식을 그대로 반영합니다.
3. Candle은 `config.json`을 파싱해 모델 메타데이터를 추출하고, `VarBuilder`의 가중치로 해당 Rust 모델 클래스를 인스턴스화합니다.

## 자료

- [Candle](https://github.com/huggingface/candle) 문서
