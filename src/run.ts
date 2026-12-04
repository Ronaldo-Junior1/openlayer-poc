// Ponto de entrada do batchCommand.
// O CLIHandler do SDK lê --dataset-path e --output-dir, chama model.run()
// para cada linha do dataset e grava output/<dataset>/dataset.json + config.json
// no formato que o Openlayer espera.
import CLIHandler from "openlayer/lib/core/cli";
import { MyModel } from "./models/myModel";

const model = new MyModel();
const cliHandler = new CLIHandler(model.run.bind(model));
cliHandler.runFromCLI();
