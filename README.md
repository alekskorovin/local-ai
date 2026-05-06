# Local AI

## Download a model

### Download a tiny model

Go to the [https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF](https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF) page and check the download process.

#### Install huggingface_hub cli

```
pip install -U "huggingface_hub[cli]"
```

#### Download a model

```
hf download bartowski/Llama-3.2-1B-Instruct-GGUF --include "Llama-3.2-1B-Instruct-Q4_K_M.gguf" --local-dir ./
```

## Setup a bun project


### Install dependencies

```
bun install
```

### Run a local AI server

```
npm start
```

# References

- [GGUF format](https://huggingface.co/docs/hub/gguf)




