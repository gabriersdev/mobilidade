import FastForwardIcon from "@/components/ui/fast-forward-icon/fast-forward-icon.jsx";

export default [
  {
    label: "Noturno",
    abrev: (
      <span style={{fontSize: "0.75rem"}}>NOT</span>
    ),
    color: "primary"
  },
  {
    label: "Saí em até 15 minutos",
    abrev: (
      <span className={"text-small"}>
        <FastForwardIcon width={14} height={16}/>
      </span>
    ),
    color: "danger"
  },
  {
    label: "Próximas partidas",
    abrev: (
      <span className={"text-small"}>
        <FastForwardIcon width={14} height={16}/>
      </span>
    ),
    color: "secondary"
  },
];
